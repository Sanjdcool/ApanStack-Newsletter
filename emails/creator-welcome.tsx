import { Button, Text } from "@react-email/components";
import * as React from "react";
import { BaseEmail } from "./layouts/base";

interface CreatorWelcomeEmailProps {
  creatorName: string;
  onboardingUrl: string;
  dashboardUrl: string;
  quickStartUrl: string;
}

export default function CreatorWelcomeEmail({
  creatorName,
  onboardingUrl,
  dashboardUrl,
  quickStartUrl,
}: CreatorWelcomeEmailProps) {
  return (
    <BaseEmail
      preview="Welcome to Letterstack. Let's get your first issue out."
      publicationName="Letterstack"
    >
      <Text style={heading}>Welcome, {creatorName}</Text>
      <Text style={body}>
        Your account is ready. Start with onboarding to set up your
        publication, create your first post, and send your first campaign.
      </Text>
      <Button href={onboardingUrl} style={primaryButton}>
        Start onboarding
      </Button>
      <Text style={body}>
        If you already finished onboarding, go straight to your dashboard.
      </Text>
      <Button href={dashboardUrl} style={secondaryButton}>
        Open dashboard
      </Button>
      <Text style={body}>
        Need a clear path? Follow the 30-minute quick-start checklist.
      </Text>
      <Button href={quickStartUrl} style={secondaryButton}>
        View quick-start guide
      </Button>
      <Text style={hint}>
        Reply to this email if you need help. We monitor creator onboarding
        closely during beta.
      </Text>
    </BaseEmail>
  );
}

CreatorWelcomeEmail.PreviewProps = {
  creatorName: "Aditi",
  onboardingUrl: "https://example.com/onboarding",
  dashboardUrl: "https://example.com/dashboard",
  quickStartUrl: "https://example.com/dashboard/quick-start",
} satisfies CreatorWelcomeEmailProps;

const heading: React.CSSProperties = {
  fontSize: "22px",
  fontWeight: "700",
  color: "#1a1a1a",
  margin: "0 0 14px",
};

const body: React.CSSProperties = {
  fontSize: "16px",
  color: "#4a4a4a",
  lineHeight: "1.6",
  margin: "0 0 16px",
};

const primaryButton: React.CSSProperties = {
  backgroundColor: "#0066ff",
  borderRadius: "6px",
  color: "#ffffff",
  fontSize: "15px",
  fontWeight: "600",
  padding: "12px 24px",
  textDecoration: "none",
  display: "inline-block",
  margin: "0 0 20px",
};

const secondaryButton: React.CSSProperties = {
  backgroundColor: "#f3f4f6",
  borderRadius: "6px",
  color: "#1a1a1a",
  fontSize: "15px",
  fontWeight: "500",
  padding: "12px 20px",
  textDecoration: "none",
  display: "inline-block",
  margin: "0 0 20px",
  border: "1px solid #e5e7eb",
};

const hint: React.CSSProperties = {
  fontSize: "13px",
  color: "#8898aa",
  lineHeight: "1.6",
  margin: "0",
};
