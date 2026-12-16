import type { Application } from "@/features/mbopo-registration/types";

// Who appears on the public voting site: submitted applicants who are in
// the Grand Finale and still in the running.
export function isFinalist(
  application: Application | null | undefined,
): boolean {
  return (
    application?.status === "submitted" &&
    application.stage === "grand_finale" &&
    application.candidateStatus !== "eliminated" &&
    application.candidateStatus !== "disqualified"
  );
}
