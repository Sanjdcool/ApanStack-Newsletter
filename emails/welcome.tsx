import { Button, Text } from "@react-email/components";
import * as React from "react";
import { BaseEmail } from "./layouts/base";

interface WelcomeEmailProps {
  publicationName: string;
  latestPostUrl?: string;
  latestPostTitle?: string;
  unsubscribeUrl: string;
}

export default function WelcomeEmail({
  publicationName,
  latestPostUrl,
  latestPostTitle,
  unsubscribeUrl,
}: WelcomeEmailProps) {
  return (
    <BaseEmail
      preview={`Welcome to ${publicationName}! You're all set.`}
      publicationName={publicationName}
      unsubscribeUrl={unsubscribeUrl}
    >
      <Text style={heading}>You&apos;re subscribed! 🎉</Text>
      <Text style={body}>
        Welcome to <strong>{publicationName}</strong>. Your subscription is now
        active — you&apos;ll get our latest issues delivered straight to your
        inbox.
      </Text>

      {latestPostUrl && latestPostTitle && (
        <>
          <Text style={subheading}>Catch up on the latest</Text>
          <Button href={latestPostUrl} style={button}>
            {latestPostTitle}
          </Button>
        </>
      )}

      <Text style={body}>
        Have a question or feedback? Just reply to this email — we read every
        message.
      </Text>
    </BaseEmail>
  );
}

WelcomeEmail.PreviewProps = {
  publicationName: "The Weekly Brief",
  latestPostTitle: "Issue #12 — What's happening in tech this week",
  latestPostUrl: "https://example.com/posts/issue-12",
  unsubscribeUrl: "https://example.com/unsubscribe?token=preview",
} satisfies WelcomeEmailProps;

const heading: React.CSSProperties = {
  fontSize: "22px",
  fontWeight: "700",
  color: "#1a1a1a",
  margin: "0 0 16px",
};

const subheading: React.CSSProperties = {
  fontSize: "14px",
  fontWeight: "600",
  color: "#6b7280",
  textTransform: "uppercase",
  letterSpacing: "0.05em",
  margin: "20px 0 8px",
};

const body: React.CSSProperties = {
  fontSize: "16px",
  color: "#4a4a4a",
  lineHeight: "1.6",
  margin: "0 0 16px",
};

const button: React.CSSProperties = {
  backgroundColor: "#f3f4f6",
  borderRadius: "6px",
  color: "#1a1a1a",
  fontSize: "15px",
  fontWeight: "500",
  padding: "12px 20px",
  textDecoration: "none",
  display: "inline-block",
  margin: "0 0 24px",
  border: "1px solid #e5e7eb",
};
