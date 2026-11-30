import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import {
  CalendarCheck,
  Copy,
  Flag,
  Hash,
  MapPin,
  PartyPopper,
  Sparkles,
  Users,
} from "lucide-react";
import { DashboardShell } from "@/shared/components";
import {
  Button,
  sonnerToast,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/ui";
import { useAuth } from "@/features/auth";
import { useRegistrationStatus } from "@/features/registration-status";
import { getMyApplication } from "@/features/mbopo-registration/api";
import {
  STAGE_LABELS,
  STATUS_COPY,
} from "@/features/dashboard/utils/candidateProgress";
import {
  Stack,
  Hero,
  HeroIcon,
  HeroEyebrow,
  HeroTitle,
  HeroText,
  GroupPill,
  RefBox,
  RefLabel,
  RefCode,
  Grid,
  Item,
  ItemIcon,
  ItemLabel,
  ItemValue,
  Steps,
  Muted,
} from "./AuditionsPage.styles";

export function AuditionsPage() {
  const { user } = useAuth();

  useEffect(() => {
    document.title = "Auditions | Mbopo Akwa Ibom";
  }, []);

  const { data: application, isLoading } = useQuery({
    queryKey: ["mbopo-registration", "application", user?.id],
    queryFn: getMyApplication,
    enabled: Boolean(user),
  });

  const registrationClosed = useRegistrationStatus().data?.status === "closed";

  if (!user) return null;

  const referenceCode = application?.referenceCode ?? undefined;
  const submitted = application?.status === "submitted";
  const status = application?.candidateStatus ?? null;
  const out = status === "eliminated" || status === "disqualified";
  const groupName = application?.group?.name;
  const firstName = user.firstName ?? "there";
  const fullName = [user.firstName, application?.middleName, user.lastName]
    .filter(Boolean)
    .join(" ");

  const copyRef = async () => {
    if (!referenceCode) return;
    try {
      await navigator.clipboard.writeText(referenceCode);
      sonnerToast.success("Reference code copied");
    } catch {
      sonnerToast.error("Couldn't copy — please write it down instead.");
    }
  };

  return (
    <DashboardShell title="Auditions" referenceCode={referenceCode}>
      <Stack>
        {isLoading ? (
          <Muted>Loading your auditions details…</Muted>
        ) : !submitted ? (
          <Card>
            <CardHeader>
              <CardTitle>Auditions</CardTitle>
              <CardDescription>
                {registrationClosed
                  ? "Registration is closed. Only applicants who submitted before registration ended take part in the auditions."
                  : "This page opens up once you've submitted your Mbopo Akwa Ibom application."}
              </CardDescription>
            </CardHeader>
            {!registrationClosed && (
              <CardContent>
                <Button asChild>
                  <Link to="/mbopo-registration">Go to registration</Link>
                </Button>
              </CardContent>
            )}
          </Card>
        ) : (
          <>
            <Hero $muted={out || !groupName}>
              <HeroIcon>
                {groupName && !out ? (
                  <PartyPopper size={28} />
                ) : (
                  <Sparkles size={28} />
                )}
              </HeroIcon>
              <div>
                <HeroEyebrow>
                  {out
                    ? "Auditions update"
                    : groupName
                      ? "Congratulations!"
                      : "Application received"}
                </HeroEyebrow>
                <HeroTitle>
                  {out
                    ? `Thank you, ${firstName}`
                    : groupName
                      ? `Well done, ${firstName} — you're in!`
                      : `You're on the list, ${firstName}`}
                </HeroTitle>
                <HeroText>
                  {out
                    ? "Thank you for taking part in Mbopo Akwa Ibom. Check your notifications for details about your participation."
                    : groupName
                      ? "You have been placed in an audition group for Mbopo Akwa Ibom. Your group's judges will assess you during the auditions. We're proud to have you — keep shining!"
                      : "Your application has been received. You'll be placed in an audition group soon — check back here or watch your notifications."}
                </HeroText>
                {groupName && !out && (
                  <GroupPill>
                    <Users size={16} />
                    Your group: <strong>{groupName}</strong>
                  </GroupPill>
                )}
              </div>
            </Hero>

            {referenceCode && (
              <RefBox>
                <div>
                  <RefLabel>Your reference code</RefLabel>
                  <RefCode>{referenceCode}</RefCode>
                  <Muted>
                    Keep this safe — you may be asked for it at the auditions
                    venue.
                  </Muted>
                </div>
                <Button variant="outline" onClick={copyRef}>
                  <Copy size={16} /> Copy
                </Button>
              </RefBox>
            )}

            <Card>
              <CardHeader>
                <CardTitle>Your auditions details</CardTitle>
              </CardHeader>
              <CardContent>
                <Grid>
                  <Item $wide>
                    <ItemLabel>Full name</ItemLabel>
                    <ItemValue>{fullName || user.email}</ItemValue>
                  </Item>
                  <Item>
                    <ItemIcon>
                      <Users size={16} />
                    </ItemIcon>
                    <ItemLabel>Audition group</ItemLabel>
                    <ItemValue>{groupName ?? "Not assigned yet"}</ItemValue>
                  </Item>
                  <Item>
                    <ItemIcon>
                      <Flag size={16} />
                    </ItemIcon>
                    <ItemLabel>Current stage</ItemLabel>
                    <ItemValue>
                      {application?.stage
                        ? STAGE_LABELS[application.stage]
                        : "Auditions"}
                    </ItemValue>
                  </Item>
                  <Item>
                    <ItemIcon>
                      <Sparkles size={16} />
                    </ItemIcon>
                    <ItemLabel>Status</ItemLabel>
                    <ItemValue>
                      {status ? STATUS_COPY[status].label : "Active"}
                    </ItemValue>
                  </Item>
                  {application?.localGovernment && (
                    <Item>
                      <ItemIcon>
                        <MapPin size={16} />
                      </ItemIcon>
                      <ItemLabel>Local government</ItemLabel>
                      <ItemValue>{application.localGovernment}</ItemValue>
                    </Item>
                  )}
                  {application?.submittedAt && (
                    <Item>
                      <ItemIcon>
                        <CalendarCheck size={16} />
                      </ItemIcon>
                      <ItemLabel>Submitted on</ItemLabel>
                      <ItemValue>
                        {format(
                          new Date(application.submittedAt),
                          "d MMMM yyyy",
                        )}
                      </ItemValue>
                    </Item>
                  )}
                  {application?.phone && (
                    <Item>
                      <ItemIcon>
                        <Hash size={16} />
                      </ItemIcon>
                      <ItemLabel>Phone</ItemLabel>
                      <ItemValue>{application.phone}</ItemValue>
                    </Item>
                  )}
                </Grid>
              </CardContent>
            </Card>

            {!out && (
              <Card>
                <CardHeader>
                  <CardTitle>What happens next</CardTitle>
                </CardHeader>
                <CardContent>
                  <Steps>
                    <li>
                      Watch your notifications and email for the auditions date,
                      time and venue.
                    </li>
                    <li>
                      Bring your reference code and a valid means of
                      identification on the day.
                    </li>
                    <li>
                      Judges in your group will score your audition. Results are
                      shared once the stage closes.
                    </li>
                  </Steps>
                </CardContent>
              </Card>
            )}
          </>
        )}
      </Stack>
    </DashboardShell>
  );
}
