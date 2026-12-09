import { API_BASE_URL } from "./config";
import { localStore, STORAGE_KEYS } from "./storage";

export class ApiError extends Error {
  status: number;
  // Per-field Joi messages, when the backend's validate() middleware is
  // what rejected the request — see validate.ts's respondWithErrors.
  errors?: string[];
  // Whatever the backend put in the envelope's `data` alongside an error
  // status — e.g. verify-identity.service.ts's 422 ineligible response
  // carries `{ reasons: string[] }` here, not in `errors`.
  data?: unknown;
  kind: "http" | "network" | "timeout" | "bad_response";

  constructor(
    message: string,
    status: number,
    errors?: string[],
    data?: unknown,
    kind: "http" | "network" | "timeout" | "bad_response" = "http",
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
    this.data = data;
    this.kind = kind;
  }
}

// ── Error management ────────────────────────────────────────────────────
// Every failure surfaces as an ApiError with a message that is safe to show:
//  • "network"      — the request never reached a server (offline, wrong
//                     address, CORS, server down);
//  • "timeout"      — no answer within REQUEST_TIMEOUT_MS;
//  • "bad_response" — something answered, but not with the API's JSON (e.g.
//                     the site's own HTML page because the API address is
//                     missing, or a proxy/gateway error page);
//  • "http"         — the API answered with an error status.
const REQUEST_TIMEOUT_MS = 30_000;
const DOWNLOAD_TIMEOUT_MS = 120_000;

const NETWORK_MESSAGE =
  "Can't reach the server. Check your internet connection and try again.";
const TIMEOUT_MESSAGE =
  "The server is taking too long to respond. Please try again.";

function statusMessage(status: number): string {
  if (status === 401) return "Your session has expired. Please sign in again.";
  if (status === 403) return "You don't have permission to do that.";
  if (status === 404) return "We couldn't find what you were looking for.";
  if (status === 408) return TIMEOUT_MESSAGE;
  if (status === 429)
    return "Too many attempts. Please wait a moment and try again.";
  if (status === 502 || status === 503 || status === 504)
    return "The server is temporarily unavailable. Please try again in a moment.";
  if (status >= 500)
    return "The server ran into a problem. Please try again shortly.";
  return `The request failed (error ${status}). Please try again.`;
}

// A 2xx/4xx/5xx that isn't the API's JSON envelope.
function unexpectedResponse(response: Response): ApiError {
  const message = !API_BASE_URL
    ? "This app isn't connected to its server (the API address is not set). Please contact support."
    : response.ok
      ? "The server sent a response we couldn't read. Please try again, or contact support if it keeps happening."
      : statusMessage(response.status);
  return new ApiError(
    message,
    response.status,
    undefined,
    undefined,
    "bad_response",
  );
}

async function send(
  url: string,
  init: RequestInit,
  timeoutMs: number,
): Promise<Response> {
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);
  const outer = init.signal;
  if (outer) {
    if (outer.aborted) controller.abort();
    else
      outer.addEventListener("abort", () => controller.abort(), { once: true });
  }
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } catch (error) {
    if (timedOut) {
      throw new ApiError(TIMEOUT_MESSAGE, 0, undefined, undefined, "timeout");
    }
    // The caller cancelled it on purpose — not a failure to report.
    if (outer?.aborted) throw error;
    throw new ApiError(NETWORK_MESSAGE, 0, undefined, undefined, "network");
  } finally {
    clearTimeout(timer);
  }
}

// True for problems that aren't the user's doing and aren't a business-rule
// rejection: no connection, timeouts, unreadable replies, server faults.
// Safe to retry once and worth a global heads-up.
export function isConnectivityError(error: unknown): boolean {
  return (
    error instanceof ApiError && (error.kind !== "http" || error.status >= 500)
  );
}

interface ApiEnvelope<T> {
  status: "success" | "error";
  message: string;
  data?: T;
  errors?: string[];
}

// Every authenticated request carries both tokens unconditionally — the
// backend's authenticate middleware only actually reads x-refresh-token
// when the access token has already expired, so sending it unused on every
// other request is harmless and avoids decoding the JWT client-side just
// to predict when it's about to expire.
function getStoredTokens() {
  return {
    accessToken: localStore.get<string>(STORAGE_KEYS.authToken),
    refreshToken: localStore.get<string>(STORAGE_KEYS.authRefreshToken),
  };
}

// A refresh that happens inside authenticate.ts rotates both tokens and
// hands the new ones back on these two response headers (see that
// middleware, and app.ts's cors() exposedHeaders) — store them immediately
// so the next request already uses the refreshed pair instead of the one
// that just expired.
function captureRotatedTokens(response: Response): void {
  if (response.status === 304) return;
  const nextAccessToken = response.headers.get("x-access-token");
  const nextRefreshToken = response.headers.get("x-refresh-token");
  if (nextAccessToken) localStore.set(STORAGE_KEYS.authToken, nextAccessToken);
  if (nextRefreshToken) {
    localStore.set(STORAGE_KEYS.authRefreshToken, nextRefreshToken);
  }
}

export async function request<T>(
  path: string,
  init?: RequestInit,
  isRetry = false,
): Promise<T> {
  const { accessToken, refreshToken } = getStoredTokens();

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(init?.headers as Record<string, string> | undefined),
  };
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
  if (refreshToken) headers["x-refresh-token"] = refreshToken;

  const response = await send(
    `${API_BASE_URL}${path}`,
    { ...init, headers, cache: "no-store" },
    REQUEST_TIMEOUT_MS,
  );

  captureRotatedTokens(response);

  if (response.status === 204) return undefined as T;

  const body = (await response.json().catch(() => undefined)) as
    ApiEnvelope<T> | undefined;

  // Not the API's JSON at all (see unexpectedResponse) — never treat it as
  // a success, which is what used to leave a login spinning silently.
  if (!body || typeof body !== "object") throw unexpectedResponse(response);

  if (!response.ok) {
    // The tokens changed while this request was in flight (a new login, or
    // another request already refreshed them). Retry once with the current
    // pair instead of failing on a stale one.
    if (response.status === 401 && accessToken && !isRetry) {
      const currentToken = localStore.get<string>(STORAGE_KEYS.authToken);
      if (currentToken && currentToken !== accessToken) {
        return request<T>(path, init, true);
      }
    }

    throw new ApiError(
      body.message || statusMessage(response.status),
      response.status,
      body.errors,
      body.data,
    );
  }

  return body.data as T;
}

// The backend marks every deliberate rejection it throws (wrong password,
// duplicate email, a business rule like the video-pitch lock) as
// `isOperational: true` and gives it a status below 500 with a message
// that's already safe to show verbatim — see its error-handler.ts. A 5xx,
// or anything that wasn't even an ApiError (a network failure, a bad
// response body), isn't something the backend wrote for a user to read,
// so those fall back to a generic message instead.
export function friendlyMessage(
  error: unknown,
  fallback = "Something went wrong. Please try again.",
): string {
  if (!(error instanceof ApiError)) return fallback;
  // Connection problems and unreadable replies get their own specific
  // message — never the action-specific fallback, which would misreport
  // them (e.g. "Incorrect password" when the server is simply unreachable).
  if (error.kind !== "http") return error.message;
  return error.status < 500 ? error.message : fallback;
}
