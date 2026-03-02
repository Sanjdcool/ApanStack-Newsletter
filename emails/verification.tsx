import { Button, Link, Text } from "@react-email/components";
import * as React from "react";
import { BaseEmail } from "./layouts/base";

interface VerificationEmailProps {
  publicationName: string;
  verificationUrl: string;
}

export default function VerificationEmail({
  publicationName,
  verificationUrl,
}: VerificationEmailProps) {
  return (
    <BaseEmail
      preview={`Verify your subscription to ${publicationName}`}
      publicationName={publicationName}
    >
      <Text style={heading}>Confirm your subscription</Text>
      <Text style={body}>
        Thanks for signing up! Click the button below to verify your email
        address and activate your subscription to{" "}
        <strong>{publicationName}</strong>.
      </Text>
      <Button href={verificationUrl} style={button}>
        Verify my email
      </Button>
      <Text style={hint}>
        This link expires in 24 hours. If you didn&apos;t sign up for{" "}
        {publicationName}, you can safely ignore this email.
      </Text>
      <Text style={hint}>
        Or copy and paste this URL into your browser:{" "}
        <Link href={verificationUrl} style={{ color: "#0066ff" }}>
          {verificationUrl}
        </Link>
      </Text>
    </BaseEmail>
  );
}

VerificationEmail.PreviewProps = {
  publicationName: "The Weekly Brief",
  verificationUrl: "https://example.com/verify-email?token=abc123",
} satisfies VerificationEmailProps;

const heading: React.CSSProperties = {
  fontSize: "20px",
  fontWeight: "600",
  color: "#1a1a1a",
  margin: "0 0 12px",
};

const body: React.CSSProperties = {
  fontSize: "16px",
  color: "#4a4a4a",
  lineHeight: "1.6",
  margin: "0 0 24px",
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

const hint: React.CSSProperties = {
  fontSize: "13px",
  color: "#8898aa",
  lineHeight: "1.6",
  margin: "8px 0",
};
