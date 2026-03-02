/**
 * Drip Email Worker
 *
 * Runs as a standalone process (not inside Next.js).
 * Start with: npx tsx lib/workers/drip-worker.ts
 *
 * Processes drip-emails queue jobs from BullMQ.
 * Each job handles one enrollment step: looks up the current step, sends the
 * email, advances currentStep, and schedules the next job with the appropriate
 * delay.  On the final step, marks the enrollment as completed.
 */

import { Worker, Job } from "bullmq";
import IORedis from "ioredis";
import { PrismaClient } from "@prisma/client";
import { Resend } from "resend";
import type { DripJobData } from "@/lib/queue";

const prisma = new PrismaClient();
const resend = new Resend(process.env.RESEND_API_KEY);

async function processDripStep(job: Job<DripJobData>) {
  const { enrollmentId } = job.data;

  const enrollment = await prisma.dripEnrollment.findUnique({
    where: { id: enrollmentId },
    include: {
      subscriber: {
        select: { id: true, email: true, firstName: true, status: true },
      },
      sequence: {
        select: { id: true, publicationId: true, isActive: true },
        include: {
          publication: {
            select: { name: true, fromEmail: true, fromName: true },
          },
        },
      },
    },
  });

  if (!enrollment) {
    console.warn(`[DripWorker] Enrollment ${enrollmentId} not found — skipping`);
    return;
  }

  // Stop if enrollment already completed or subscriber unsubscribed
  if (enrollment.completedAt) {
    console.log(`[DripWorker] Enrollment ${enrollmentId} already completed — skipping`);
    return;
  }
  if (enrollment.subscriber.status !== "ACTIVE") {
    console.log(`[DripWorker] Subscriber ${enrollment.subscriber.id} not active — skipping`);
    return;
  }
  if (!enrollment.sequence.isActive) {
    console.log(`[DripWorker] Sequence ${enrollment.sequence.id} is inactive — skipping`);
    return;
  }

  const step = await prisma.dripStep.findFirst({
    where: {
      sequenceId: enrollment.sequenceId,
      stepNumber: enrollment.currentStep,
    },
  });

  if (!step) {
    // No more steps: mark completed
    await prisma.dripEnrollment.update({
      where: { id: enrollmentId },
      data: { completedAt: new Date() },
    });
    console.log(`[DripWorker] Enrollment ${enrollmentId} completed (no step ${enrollment.currentStep})`);
    return;
  }

  // Build from address
  const pub = enrollment.sequence.publication;
  const fromAddress =
    pub.fromEmail
      ? `${pub.fromName || pub.name} <${pub.fromEmail}>`
      : `${pub.name} <onboarding@resend.dev>`;

  // Send the email
  const { error } = await resend.emails.send({
    from: fromAddress,
    to: enrollment.subscriber.email,
    subject: step.subject,
    html: step.htmlContent,
  });

  if (error) {
    console.error(`[DripWorker] Failed to send step ${step.stepNumber} to ${enrollment.subscriber.email}:`, error);
    throw new Error(`Resend error: ${JSON.stringify(error)}`);
  }

  console.log(`[DripWorker] Sent step ${step.stepNumber} to ${enrollment.subscriber.email}`);

  // Advance enrollment to next step
  const nextStepNumber = enrollment.currentStep + 1;
  const nextStep = await prisma.dripStep.findFirst({
    where: { sequenceId: enrollment.sequenceId, stepNumber: nextStepNumber },
    select: { delayDays: true },
  });

  if (nextStep) {
    // Update currentStep and schedule next job
    await prisma.dripEnrollment.update({
      where: { id: enrollmentId },
      data: { currentStep: nextStepNumber },
    });

    const delayMs = nextStep.delayDays * 24 * 60 * 60 * 1000;
    const { getDripQueue } = await import("@/lib/queue");
    const queue = getDripQueue();
    if (queue) {
      await queue.add("send-drip-step", { enrollmentId }, {
        delay: delayMs,
        attempts: 3,
        backoff: { type: "exponential", delay: 5000 },
        removeOnComplete: { count: 200 },
        removeOnFail: { count: 100 },
      });
      console.log(`[DripWorker] Scheduled step ${nextStepNumber} in ${nextStep.delayDays}d for enrollment ${enrollmentId}`);
    }
  } else {
    // No next step — mark completed
    await prisma.dripEnrollment.update({
      where: { id: enrollmentId },
      data: {
        currentStep: nextStepNumber,
        completedAt: new Date(),
      },
    });
    console.log(`[DripWorker] Enrollment ${enrollmentId} completed after step ${step.stepNumber}`);
  }
}

// ── Bootstrap worker ──────────────────────────────────────────────────────

if (!process.env.REDIS_URL) {
  console.error("[DripWorker] REDIS_URL is not set. Exiting.");
  process.exit(1);
}

const connection = new IORedis(process.env.REDIS_URL, {
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
});

const worker = new Worker<DripJobData>("drip-emails", processDripStep, {
  connection,
  concurrency: 5,
});

worker.on("completed", (job) =>
  console.log(`[DripWorker] Job ${job.id} completed`)
);
worker.on("failed", (job, err) =>
  console.error(`[DripWorker] Job ${job?.id} failed:`, err.message)
);

console.log("[DripWorker] Started — listening for drip-emails jobs");
