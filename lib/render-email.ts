import { render } from "@react-email/components";
import VerificationEmail from "@/emails/verification";
import WelcomeEmail from "@/emails/welcome";
import NewsletterEmail from "@/emails/newsletter";
import CreatorWelcomeEmail from "@/emails/creator-welcome";

/**
 * Server-side render a React Email component to an HTML string.
 * All templates are centralised here to keep callsites clean.
 */

export async function renderVerificationEmail(opts: {
  publicationName: string;
  verificationUrl: string;
}): Promise<string> {
  return render(
    VerificationEmail({
      publicationName: opts.publicationName,
      verificationUrl: opts.verificationUrl,
    })
  );
}

export async function renderWelcomeEmail(opts: {
  publicationName: string;
  unsubscribeUrl: string;
  latestPostUrl?: string;
  latestPostTitle?: string;
}): Promise<string> {
  return render(
    WelcomeEmail({
      publicationName: opts.publicationName,
      unsubscribeUrl: opts.unsubscribeUrl,
      latestPostUrl: opts.latestPostUrl,
      latestPostTitle: opts.latestPostTitle,
    })
  );
}

export async function renderNewsletterEmail(opts: {
  publicationName: string;
  subject: string;
  contentHtml: string;
  readMoreUrl?: string;
  unsubscribeUrl: string;
}): Promise<string> {
  return render(
    NewsletterEmail({
      publicationName: opts.publicationName,
      subject: opts.subject,
      contentHtml: opts.contentHtml,
      readMoreUrl: opts.readMoreUrl,
      unsubscribeUrl: opts.unsubscribeUrl,
    })
  );
}

export async function renderCreatorWelcomeEmail(opts: {
  creatorName: string;
  onboardingUrl: string;
  dashboardUrl: string;
  quickStartUrl: string;
}): Promise<string> {
  return render(
    CreatorWelcomeEmail({
      creatorName: opts.creatorName,
      onboardingUrl: opts.onboardingUrl,
      dashboardUrl: opts.dashboardUrl,
      quickStartUrl: opts.quickStartUrl,
    })
  );
}
