import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { sendEmail } from "@/lib/email";
import { renderWelcomeEmail } from "@/lib/render-email";
import { enqueueDripStep } from "@/lib/queue";
import { notifyNewSubscriber } from "@/lib/notifications";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get("token");

    if (!token) {
      return NextResponse.json(
        { error: "Verification token is required" },
        { status: 400 }
      );
    }

    // Find subscriber with this token
    const subscriber = await prisma.subscriber.findFirst({
      where: {
        verificationToken: token,
        verificationExpiry: {
          gte: new Date() // Token not expired
        }
      },
      include: {
        publication: true
      }
    });

    if (!subscriber) {
      return NextResponse.json(
        { error: "Invalid or expired verification token" },
        { status: 400 }
      );
    }

    // Check if already confirmed
    if (subscriber.confirmedAt) {
      return NextResponse.json({
        message: "Email already verified",
        alreadyVerified: true
      });
    }

    // Update subscriber status
    const updatedSubscriber = await prisma.subscriber.update({
      where: { id: subscriber.id },
      data: {
        confirmedAt: new Date(),
        status: "ACTIVE",
        verificationToken: null, // Clear token after use
        verificationExpiry: null
      }
    });

    await notifyNewSubscriber(
      subscriber.publication.userId,
      subscriber.email,
      subscriber.publication.name
    );

    // Send confirmation email
    try {
      const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
      const unsubscribeUrl = subscriber.unsubscribeToken
        ? `${baseUrl}/unsubscribe?token=${subscriber.unsubscribeToken}`
        : `${baseUrl}/unsubscribe`;
      const emailHtml = await renderWelcomeEmail({
        publicationName: subscriber.publication.name,
        unsubscribeUrl,
      });
      await sendEmail({
        to: subscriber.email,
        subject: `Welcome to ${subscriber.publication.name}! 🎉`,
        html: emailHtml
      });
    } catch (emailError) {
      console.error("Failed to send confirmation email:", emailError);
      // Don't fail if confirmation email fails
    }

    // Auto-enroll in active drip sequences triggered by "subscribe"
    try {
      const activeSequences = await prisma.dripSequence.findMany({
        where: {
          publicationId: subscriber.publication.id,
          isActive: true,
          triggerOn: "subscribe",
        },
        include: {
          steps: { orderBy: { stepNumber: "asc" }, take: 1, select: { stepNumber: true, delayDays: true } },
        },
      });

      for (const seq of activeSequences) {
        const alreadyEnrolled = await prisma.dripEnrollment.findUnique({
          where: {
            subscriberId_sequenceId: {
              subscriberId: updatedSubscriber.id,
              sequenceId: seq.id,
            },
          },
        });

        if (alreadyEnrolled) continue;

        const firstStep = seq.steps[0] ?? null;
        const enrollment = await prisma.dripEnrollment.create({
          data: {
            subscriberId: updatedSubscriber.id,
            sequenceId: seq.id,
            currentStep: firstStep?.stepNumber ?? 1,
          },
        });

        if (firstStep) {
          const delayMs = firstStep.delayDays * 24 * 60 * 60 * 1000;
          await enqueueDripStep({ enrollmentId: enrollment.id }, delayMs);
        }
      }
    } catch (dripError) {
      console.error("Failed to auto-enroll in drip sequences:", dripError);
      // Don't fail verification if drip enrollment fails
    }

    return NextResponse.json({
      message: "Email verified successfully!",
      success: true
    });
  } catch (error) {
    console.error("Error verifying email:", error);
    return NextResponse.json(
      { error: "Failed to verify email" },
      { status: 500 }
    );
  }
}

