import {
  CalendarDays,
  CheckCircle2,
  Clock,
  FileEdit,
  Flag,
} from "lucide-react";
import { format } from "date-fns";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/shared/ui";
import type { Application } from "@/features/mbopo-registration";
import { STAGE_LABELS, STATUS_COPY } from "../utils/candidateProgress";
import {
  StatusRow,
  StatusBadge,
  ToneBadge,
  MetaList,
  MetaRow,
  MetaIcon,
  MetaText,
  MetaLabel,
  MetaValue,
} from "./ApplicationStatusCard.styles";

export interface ApplicationStatusCardProps {
  application: Application | undefined;
  memberSince?: string;
}

export function ApplicationStatusCard({
  application,
  memberSince,
}: ApplicationStatusCardProps) {
  const submitted = application?.status === "submitted";
  const inProgress = !submitted && Boolean(application);
  const stage = application?.stage ?? null;
  const judgingStatus = application?.candidateStatus ?? null;

  const description = submitted
    ? "Your Mbopo Akwa Ibom application has been received."
    : inProgress
      ? "Your application is saved as a draft. Pick up where you left off anytime."
      : "You have not started your Mbopo Akwa Ibom application yet.";

  return (
    <Card>
      <CardHeader>
        <CardTitle>Application status</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <StatusRow>
          <StatusBadge $submitted={submitted}>
            {submitted ? (
              <CheckCircle2 size={14} />
            ) : inProgress ? (
              <FileEdit size={14} />
            ) : (
              <Clock size={14} />
            )}
            {submitted
              ? "Submitted"
              : inProgress
                ? "In progress"
                : "Not started"}
          </StatusBadge>
          {judgingStatus && (
            <ToneBadge $tone={STATUS_COPY[judgingStatus].tone}>
              {STATUS_COPY[judgingStatus].label}
            </ToneBadge>
          )}
        </StatusRow>

        {(memberSince || stage) && (
          <MetaList>
            {stage && (
              <MetaRow>
                <MetaIcon>
                  <Flag size={15} />
                </MetaIcon>
                <MetaText>
                  <MetaLabel>Current stage</MetaLabel>
                  <MetaValue>{STAGE_LABELS[stage]}</MetaValue>
                </MetaText>
              </MetaRow>
            )}
            {memberSince && (
              <MetaRow>
                <MetaIcon>
                  <CalendarDays size={15} />
                </MetaIcon>
                <MetaText>
                  <MetaLabel>Member since</MetaLabel>
                  <MetaValue>
                    {format(new Date(memberSince), "d MMMM yyyy")}
                  </MetaValue>
                </MetaText>
              </MetaRow>
            )}
          </MetaList>
        )}
      </CardContent>
    </Card>
  );
}
