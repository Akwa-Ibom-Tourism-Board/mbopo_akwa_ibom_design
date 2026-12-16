import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Copy, ExternalLink, Share2 } from "lucide-react";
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
import { getMyApplication } from "@/features/mbopo-registration/api";
import { VOTING_SITE_URL } from "@/lib/config";
import { isFinalist } from "../utils";
import {
  Stack,
  Total,
  TotalLabel,
  TotalValue,
  LinkBox,
  Actions,
  Muted,
} from "./VotingPage.styles";

export function VotingPage() {
  const { user } = useAuth();

  useEffect(() => {
    document.title = "Voting | Mbopo Akwa Ibom";
  }, []);

  const { data: application, isLoading } = useQuery({
    queryKey: ["mbopo-registration", "application", user?.id],
    queryFn: getMyApplication,
    enabled: Boolean(user),
    // Keeps the vote total current while the page is open.
    refetchOnMount: "always",
    refetchInterval: 30_000,
  });

  if (!user) return null;

  const referenceCode = application?.referenceCode ?? undefined;
  const link =
    VOTING_SITE_URL && referenceCode
      ? `${VOTING_SITE_URL}/voting/${referenceCode}`
      : "";
  const message = "Vote for me in Mbopo Akwa Ibom!";

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(link);
      sonnerToast.success("Link copied");
    } catch {
      sonnerToast.error("Couldn't copy — press and hold the link instead.");
    }
  };

  const shareLink = async () => {
    try {
      await navigator.share({ title: message, text: message, url: link });
    } catch {
      // The share sheet was dismissed.
    }
  };

  const shareTargets = [
    {
      label: "WhatsApp",
      href: `https://wa.me/?text=${encodeURIComponent(`${message} ${link}`)}`,
    },
    {
      label: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link)}`,
    },
    {
      label: "X",
      href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(message)}&url=${encodeURIComponent(link)}`,
    },
  ];

  return (
    <DashboardShell title="Voting" referenceCode={referenceCode}>
      <Stack>
        {isLoading ? (
          <Muted>Loading your votes…</Muted>
        ) : !application || !isFinalist(application) ? (
          <Card>
            <CardHeader>
              <CardTitle>Voting</CardTitle>
              <CardDescription>
                This page is for Grand Finale contestants.
              </CardDescription>
            </CardHeader>
          </Card>
        ) : (
          <>
            <Total>
              <TotalLabel>Your total votes</TotalLabel>
              <TotalValue>
                {(application.voteCount ?? 0).toLocaleString("en-NG")}
              </TotalValue>
            </Total>

            <Card>
              <CardHeader>
                <CardTitle>Your voting link</CardTitle>
                <CardDescription>
                  Share it so people can vote for you.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {link ? (
                  <>
                    <LinkBox>{link}</LinkBox>
                    <Actions>
                      <Button onClick={copyLink}>
                        <Copy size={16} /> Copy link
                      </Button>
                      {"share" in navigator && (
                        <Button variant="outline" onClick={shareLink}>
                          <Share2 size={16} /> Share
                        </Button>
                      )}
                      {shareTargets.map((target) => (
                        <Button key={target.label} variant="outline" asChild>
                          <a
                            href={target.href}
                            target="_blank"
                            rel="noreferrer"
                          >
                            {target.label}
                          </a>
                        </Button>
                      ))}
                      <Button variant="ghost" asChild>
                        <a href={link} target="_blank" rel="noreferrer">
                          <ExternalLink size={16} /> View my page
                        </a>
                      </Button>
                    </Actions>
                  </>
                ) : (
                  <Muted>
                    Your link isn't available yet. Please check back soon.
                  </Muted>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </Stack>
    </DashboardShell>
  );
}
