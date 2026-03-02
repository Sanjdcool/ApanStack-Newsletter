import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { Webhook } from "svix";

/**
 * POST /api/webhooks/resend
 *
 * Handles Resend webhook events for email delivery tracking:
 *  - email.bounced  → mark subscriber BOUNCED
 *  - email.complained → mark subscriber COMPLAINED
 *  - email.opened   → track engagement
 *  - email.clicked  → track engagement + link
 *  - email.delivered → (future use)
 *
 * All payloads are verified via Svix HMAC signature.
 */

const WEBHOOK_SECRET = process.env.RESEND_WEBHOOK_SECRET;

export async function POST(req: NextRequest) {
  try {
    // ── 1. Verify webhook signature ──
    if (!WEBHOOK_SECRET) {
      console.error("[webhook/resend] RESEND_WEBHOOK_SECRET not configured");
      return NextResponse.json({ error: "Webhook not configured" }, { status: 500 });
    }

    const body = await req.text();
    const svixId = req.headers.get("svix-id");
    const svixTimestamp = req.headers.get("svix-timestamp");
    const svixSignature = req.headers.get("svix-signature");

    if (!svixId || !svixTimestamp || !svixSignature) {
      return NextResponse.json({ error: "Missing webhook headers" }, { status: 400 });
    }

    const wh = new Webhook(WEBHOOK_SECRET);
    let payload: ResendWebhookPayload;
    try {
      payload = wh.verify(body, {
        "svix-id": svixId,
        "svix-timestamp": svixTimestamp,
        "svix-signature": svixSignature,
      }) as ResendWebhookPayload;
    } catch {
      console.error("[webhook/resend] Invalid signature");
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }

    // ── 2. Route by event type ──
    const { type, data } = payload;
    const recipientEmail = data.to?.[0];

    if (!recipientEmail) {
      return NextResponse.json({ received: true }); // no-op
    }

    switch (type) {
      case "email.bounced":
        await handleBounce(recipientEmail, data.bounce);
        break;

      case "email.complained":
        await handleComplaint(recipientEmail);
        break;

      case "email.opened":
        await handleOpened(recipientEmail, data.tags);
        break;

      case "email.clicked":
        await handleClicked(recipientEmail, data.click, data.tags);
        break;

      case "email.delivered":
        // Future: update delivery stats
        break;

      default:
        console.log(`[webhook/resend] Unhandled event type: ${type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("[webhook/resend] Error:", error);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}

// ── Handlers ────────────────────────────────────────────

async function handleBounce(email: string, bounce?: { type?: string }) {
  const subscribers = await prisma.subscriber.findMany({
    where: { email, status: "ACTIVE" },
  });

  for (const sub of subscribers) {
    await prisma.subscriber.update({
      where: { id: sub.id },
      data: {
        status: "BOUNCED",
        bouncedAt: new Date(),
        bounceReason: bounce?.type || "unknown",
      },
    });
  }

  console.log(`[webhook/resend] Bounced: ${email} (${bounce?.type || "unknown"})`);
}

async function handleComplaint(email: string) {
  const subscribers = await prisma.subscriber.findMany({
    where: { email, status: "ACTIVE" },
  });

  for (const sub of subscribers) {
    await prisma.subscriber.update({
      where: { id: sub.id },
      data: {
        status: "COMPLAINED",
        complainedAt: new Date(),
      },
    });
  }

  console.log(`[webhook/resend] Complaint: ${email}`);
}

async function handleOpened(email: string, tags?: Record<string, string>) {
  const campaignId = tags?.campaignId;
  if (!campaignId) return;

  const subscriber = await prisma.subscriber.findFirst({
    where: { email, status: "ACTIVE" },
  });
  if (!subscriber) return;

  await prisma.subscriberEngagement.updateMany({
    where: { subscriberId: subscriber.id, campaignId },
    data: { opened: true, openedAt: new Date() },
  });

  // Increment campaign-level opens
  await prisma.emailCampaign.update({
    where: { id: campaignId },
    data: { totalOpened: { increment: 1 } },
  });
}

async function handleClicked(email: string, click?: { link?: string }, tags?: Record<string, string>) {
  const campaignId = tags?.campaignId;
  if (!campaignId) return;

  const subscriber = await prisma.subscriber.findFirst({
    where: { email, status: "ACTIVE" },
  });
  if (!subscriber) return;

  const engagement = await prisma.subscriberEngagement.findFirst({
    where: { subscriberId: subscriber.id, campaignId },
  });

  if (engagement) {
    const clickedLinks = click?.link
      ? [...new Set([...engagement.linksClicked, click.link])]
      : engagement.linksClicked;

    await prisma.subscriberEngagement.update({
      where: { id: engagement.id },
      data: {
        clicked: true,
        clickedAt: engagement.clickedAt || new Date(),
        linksClicked: clickedLinks,
      },
    });
  }

  // Increment campaign-level clicks
  await prisma.emailCampaign.update({
    where: { id: campaignId },
    data: { totalClicked: { increment: 1 } },
  });
}

// ── Types ───────────────────────────────────────────────

interface ResendWebhookPayload {
  type: string;
  data: {
    to?: string[];
    bounce?: { type?: string };
    click?: { link?: string };
    tags?: Record<string, string>;
  };
}
