import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/shared/ui";
import type { Application } from "@/features/mbopo-registration";
import { useRegistrationStatus } from "@/features/registration-status";
import { STAGE_LABELS } from "../utils/candidateProgress";
import {
  CtaCard,
  CtaCopy,
  CtaTitle,
  CtaText,
} from "./StartRegistrationCta.styles";

export function StartRegistrationCta({
  application,
}: {
  application: Application | undefined;
}) {
  const submitted = application?.status === "submitted";
  const inProgress = !submitted && Boolean(application);
  const stage = application?.stage ?? null;
  const judgingStatus = application?.candidateStatus ?? null;
  const stageLabel = stage ? STAGE_LABELS[stage] : null;
  const closed = useRegistrationStatus().data?.status === "closed";

  // Registration has fully closed: anyone who didn't submit can no longer
  // start or continue — just tell them, with no button into the form.
  if (closed && !submitted) {
    return (
      <CtaCard>
        <CtaCopy>
          <CtaTitle>Registration is closed</CtaTitle>
          <CtaText>
            Mbopo Akwa Ibom registration has ended, so applications can no
            longer be started, edited or submitted. Thank you for your interest.
          </CtaText>
        </CtaCopy>
      </CtaCard>
    );
  }

  let title = submitted
    ? "Review your application"
    : inProgress
      ? "Continue your application"
      : "Ready to begin?";
  let text = submitted
    ? "You can review the details you submitted for your Mbopo Akwa Ibom application."
    : inProgress
      ? "Pick up right where you left off; your progress has been saved. Note: a submitted video pitch cannot be re-recorded."
      : // Registration closes 21st November, 2026."
        "Complete your Mbopo Akwa Ibom registration. We will verify your NIN with a quick photo as the first step.";
  // Registration closes 21st November, 2026.";

  // Once judging has started, lead with where the contestant actually
  // stands — not just "view your application" — so logging in tells them
  // something new each time, not just that the form went through.
  if (submitted && stageLabel) {
    if (judgingStatus === "disqualified") {
      title = "Your application has been disqualified";
      text = application?.disqualificationReason
        ? `Reason: ${application.disqualificationReason}`
        : "Please reach out to the organizers if you have questions.";
    } else if (judgingStatus === "winner") {
      title = "Congratulations, you're a winner!";
      text = `You completed the ${stageLabel} stage as a winner.`;
    } else if (judgingStatus === "eliminated") {
      title = `Thank you for competing in ${stageLabel}`;
      text = "You were not selected to continue to the next stage.";
    } else {
      title = `You're in the ${stageLabel} stage`;
      text = "Keep an eye on your dashboard for updates as you compete.";
    }
  }

  const cta = submitted
    ? "View application"
    : inProgress
      ? "Continue application"
      : "Start application";

  return (
    <CtaCard>
      <CtaCopy>
        <CtaTitle>{title}</CtaTitle>
        <CtaText>{text}</CtaText>
      </CtaCopy>
      <Button asChild variant="secondary" size="lg">
        <Link to="/mbopo-registration">
          {cta} <ArrowRight size={16} />
        </Link>
      </Button>
    </CtaCard>
  );
}
