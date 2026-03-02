/**
 * BullMQ Worker — processes email-campaigns queue jobs.
 *
 * Run via: npx ts-node --project tsconfig.json scripts/email-worker.ts
 * Or: node -r tsx/cjs scripts/email-worker.ts
 *
 * Each job sends one campaign to all ACTIVE subscribers with:
 *  - Per-subscriber unsubscribeToken in links
 *  - List-Unsubscribe + List-Unsubscribe-Post headers (RFC 8058)
 *  - Bounce-rate guard (pauses if >5% bounce rate in this campaign)
 */
import { Worker, Job } from "bullmq";
import IORedis from "ioredis";
import { PrismaClient } from "@prisma/client";
import { Resend } from "resend";
import { generateUnsubscribeToken } from "../lib/tokens";

const prisma = new PrismaClient();
const resend = new Resend(process.env.RESEND_API_KEY);

const BOUNCE_RATE_THRESHOLD = 0.05; // 5%
const BATCH_SIZE = 10; // concurrent sends per batch

if (!process.env.REDIS_URL) {
  throw new Error("REDIS_URL is required to run the email worker");
}

const connection = new IORedis(process.env.REDIS_URL, {
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
});

async function processCampaignJob(job: Job) {
  const { campaignId, publicationId } = job.data;
  console.log(`[worker] Processing campaign ${campaignId}`);

  const campaign = await prisma.emailCampaign.findUnique({
    where: { id: campaignId },
  });

  if (!campaign) {
    throw new Error(`Campaign ${campaignId} not found`);
  }

  const publication = await prisma.publication.findUnique({
    where: { id: publicationId },
  });

  if (!publication) {
    throw new Error(`Publication ${publicationId} not found`);
  }

  // Mark SENDING
  await prisma.emailCampaign.update({
    where: { id: campaignId },
    data: { status: "SENDING" },
  });

  const fromEmail = publication.fromEmail || process.env.FROM_EMAIL || "onboarding@resend.dev";
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  // Fetch ACTIVE subscribers in batches via cursor
  let cursor: string | undefined;
  let totalSent = 0;
  let totalBounced = 0;
  let page = 0;

  while (true) {
    const subscribers = await prisma.subscriber.findMany({
      where: { publicationId, status: "ACTIVE" },
      take: BATCH_SIZE,
      ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
      orderBy: { id: "asc" },
      select: {
        id: true,
        email: true,
        firstName: true,
        unsubscribeToken: true,
      },
    });

    if (subscribers.length === 0) break;
    cursor = subscribers[subscribers.length - 1].id;
    page++;

    // Process batch concurrently
    const results = await Promise.allSettled(
      subscribers.map(async (sub) => {
        // Ensure subscriber has an unsubscribeToken
        let token = sub.unsubscribeToken;
        if (!token) {
          token = generateUnsubscribeToken();
          await prisma.subscriber.update({
            where: { id: sub.id },
            data: { unsubscribeToken: token },
          });
        }

        const unsubscribeUrl = `${baseUrl}/unsubscribe?token=${token}`;
        const trackingPixelUrl = `${baseUrl}/api/track/open/${campaignId}/${sub.id}`;
        const clickTrackBase = `${baseUrl}/api/track/click/${campaignId}/${sub.id}`;

        // Build personalised HTML with tracking
        const html = buildEmailHtml({
          subjectLine: campaign.subjectLine,
          previewText: campaign.previewText,
          htmlContent: campaign.htmlContent,
          publicationName: publication.name,
          unsubscribeUrl,
          trackingPixelUrl,
          clickTrackBase,
        });

        const { error } = await resend.emails.send({
          from: fromEmail,
          to: [sub.email],
          subject: campaign.subjectLine,
          html,
          headers: {
            "List-Unsubscribe": `<${unsubscribeUrl}>`,
            "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
          },
        });

        if (error) throw error;

        // Track engagement record
        await prisma.subscriberEngagement.create({
          data: { subscriberId: sub.id, campaignId },
        });

        return sub.id;
      })
    );

    for (const r of results) {
      if (r.status === "fulfilled") {
        totalSent++;
      } else {
        totalBounced++;
        console.error(`[worker] Send failed:`, r.reason);
      }
    }

    // Bounce-rate guard: stop early if too many failures
    const total = totalSent + totalBounced;
    if (total >= 20 && totalBounced / total > BOUNCE_RATE_THRESHOLD) {
      console.error(
        `[worker] Bounce rate ${((totalBounced / total) * 100).toFixed(1)}% exceeds threshold — pausing campaign ${campaignId}`
      );
      await prisma.emailCampaign.update({
        where: { id: campaignId },
        data: {
          status: "FAILED",
          totalSent,
          totalBounced,
        },
      });
      throw new Error(`Bounce rate exceeded threshold (${totalBounced}/${total})`);
    }

    // Report progress
    await job.updateProgress(Math.round((page * BATCH_SIZE * 100) / (page * BATCH_SIZE + BATCH_SIZE)));
  }

  // Finalize
  await prisma.emailCampaign.update({
    where: { id: campaignId },
    data: {
      status: "SENT",
      totalSent,
      totalBounced,
      sentAt: new Date(),
    },
  });

  console.log(`[worker] Campaign ${campaignId} done — sent: ${totalSent}, bounced: ${totalBounced}`);
  return { totalSent, totalBounced };
}

function buildEmailHtml(opts: {
  subjectLine: string;
  previewText: string | null;
  htmlContent: string;
  publicationName: string;
  unsubscribeUrl: string;
  trackingPixelUrl: string;
  clickTrackBase: string;
}): string {
  const preheader = opts.previewText
    ? `<div style="display:none;font-size:1px;color:#fff;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;">${opts.previewText}</div>`
    : "";

  // Wrap links in click-tracking redirect
  const trackedContent = opts.htmlContent.replace(
    /<a\s+([^>]*?)href=["']([^"']+)["']/gi,
    (_match, attrs, href) => {
      // Skip mailto/tel/anchor links
      if (/^(mailto:|tel:|#)/.test(href)) return _match;
      const tracked = `${opts.clickTrackBase}?url=${encodeURIComponent(href)}`;
      return `<a ${attrs}href="${tracked}"`;
    }
  );

  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><title>${opts.subjectLine}</title></head>
<body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;line-height:1.6;color:#333;max-width:600px;margin:0 auto;padding:20px;">
${preheader}
${trackedContent}
<hr style="border:none;border-top:1px solid #eee;margin:30px 0;">
<p style="font-size:12px;color:#999;text-align:center;">
You're receiving this because you subscribed to ${opts.publicationName}.<br>
<a href="${opts.unsubscribeUrl}" style="color:#666;">Unsubscribe</a>
</p>
<img src="${opts.trackingPixelUrl}" width="1" height="1" alt="" style="display:none;" />
</body></html>`;
}

// Start the worker
const worker = new Worker("email-campaigns", processCampaignJob, {
  connection,
  concurrency: 1, // one campaign at a time
});

worker.on("completed", (job) => {
  console.log(`[worker] Job ${job.id} completed`);
});

worker.on("failed", (job, err) => {
  console.error(`[worker] Job ${job?.id} failed:`, err.message);
});

console.log("[worker] Email campaign worker started — waiting for jobs...");
