import { Button, Html, Text } from "@react-email/components";
import * as React from "react";
import { BaseEmail } from "./layouts/base";

interface NewsletterEmailProps {
  publicationName: string;
  subject: string;
  contentHtml: string;
  readMoreUrl?: string;
  unsubscribeUrl: string;
}

export default function NewsletterEmail({
  publicationName,
  subject,
  contentHtml,
  readMoreUrl,
  unsubscribeUrl,
}: NewsletterEmailProps) {
  return (
    <BaseEmail
      preview={subject}
      publicationName={publicationName}
      unsubscribeUrl={unsubscribeUrl}
    >
      <Text style={heading}>{subject}</Text>

      {/* Render pre-built HTML content inside an isolated section */}
      <Html>
        <div
          style={contentWrapper}
          dangerouslySetInnerHTML={{ __html: contentHtml }}
        />
      </Html>

      {readMoreUrl && (
        <Button href={readMoreUrl} style={button}>
          Read on the web
        </Button>
      )}
    </BaseEmail>
  );
}

NewsletterEmail.PreviewProps = {
  publicationName: "The Weekly Brief",
  subject: "Issue #12 — What's happening in tech this week",
  contentHtml:
    "<p>Welcome to another edition of The Weekly Brief. Here's what caught our attention this week...</p>",
  readMoreUrl: "https://example.com/posts/issue-12",
  unsubscribeUrl: "https://example.com/unsubscribe?token=preview",
} satisfies NewsletterEmailProps;

const heading: React.CSSProperties = {
  fontSize: "22px",
  fontWeight: "700",
  color: "#1a1a1a",
  margin: "0 0 20px",
  lineHeight: "1.3",
};

const contentWrapper: React.CSSProperties = {
  fontSize: "16px",
  color: "#333333",
  lineHeight: "1.7",
  marginBottom: "28px",
};

const button: React.CSSProperties = {
  backgroundColor: "#0066ff",
  borderRadius: "6px",
  color: "#ffffff",
  fontSize: "15px",
  fontWeight: "600",
  padding: "12px 28px",
  textDecoration: "none",
  display: "inline-block",
  margin: "0 0 24px",
};
