import {
  Body,
  Container,
  Head,
  Hr,
  Html,
  Link,
  Preview,
  Text,
} from "@react-email/components";
import * as React from "react";

interface BaseEmailProps {
  preview: string;
  publicationName: string;
  unsubscribeUrl?: string;
  children: React.ReactNode;
}

const BRAND_COLOR = "#0066ff";

export function BaseEmail({
  preview,
  publicationName,
  unsubscribeUrl,
  children,
}: BaseEmailProps) {
  return (
    <Html lang="en">
      <Head />
      <Preview>{preview}</Preview>
      <Body style={body}>
        <Container style={container}>
          {/* Header */}
          <Text style={header}>{publicationName}</Text>
          <Hr style={divider} />

          {/* Main content injected by child templates */}
          {children}

          {/* Footer */}
          <Hr style={divider} />
          <Text style={footer}>
            You&apos;re receiving this email because you subscribed to{" "}
            <strong>{publicationName}</strong>.
          </Text>
          {unsubscribeUrl && (
            <Text style={footer}>
              <Link href={unsubscribeUrl} style={{ color: BRAND_COLOR }}>
                Unsubscribe
              </Link>{" "}
              from this mailing list.
            </Text>
          )}
        </Container>
      </Body>
    </Html>
  );
}

const body: React.CSSProperties = {
  backgroundColor: "#f6f9fc",
  fontFamily:
    '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
};

const container: React.CSSProperties = {
  backgroundColor: "#ffffff",
  margin: "40px auto",
  padding: "40px",
  borderRadius: "8px",
  maxWidth: "600px",
};

const header: React.CSSProperties = {
  fontSize: "22px",
  fontWeight: "700",
  color: BRAND_COLOR,
  margin: "0 0 16px",
};

const divider: React.CSSProperties = {
  borderColor: "#e6ebf1",
  margin: "20px 0",
};

const footer: React.CSSProperties = {
  fontSize: "12px",
  color: "#8898aa",
  lineHeight: "1.6",
  margin: "8px 0",
};
