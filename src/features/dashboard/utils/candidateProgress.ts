import type {
  CandidateJudgingStatus,
  CandidateStage,
} from "@/features/mbopo-registration";

export const STAGE_LABELS: Record<CandidateStage, string> = {
  auditions: "Auditions",
  grand_finale: "Grand Finale",
};

export type StatusTone = "positive" | "negative" | "neutral";

export const STATUS_COPY: Record<
  CandidateJudgingStatus,
  { label: string; tone: StatusTone }
> = {
  active: { label: "Active", tone: "positive" },
  advanced: { label: "Advanced", tone: "positive" },
  eliminated: { label: "Not continuing", tone: "neutral" },
  disqualified: { label: "Disqualified", tone: "negative" },
  winner: { label: "Winner", tone: "positive" },
};
