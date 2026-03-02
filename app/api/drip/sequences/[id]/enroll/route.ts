import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/session-cache";
import { requirePublication } from "@/lib/authz";
import { enqueueDripStep } from "@/lib/queue";

interface Params {
  params: Promise<{ id: string }>;
}

// POST /api/drip/sequences/[id]/enroll
// Body: { subscriberId } — manually enroll a subscriber in a sequence
export async function POST(request: NextRequest, { params }: Params) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: sequenceId } = await params;
    const body = await request.json();
    const { subscriberId } = body;

    if (!subscriberId) {
      return NextResponse.json(
        { error: "subscriberId is required" },
        { status: 400 }
      );
    }

    const sequence = await prisma.dripSequence.findUnique({
      where: { id: sequenceId },
      select: { id: true, publicationId: true, isActive: true },
    });

    if (!sequence) {
      return NextResponse.json({ error: "Sequence not found" }, { status: 404 });
    }

    await requirePublication(session.user.id, sequence.publicationId);

    // Verify subscriber belongs to same publication
    const subscriber = await prisma.subscriber.findFirst({
      where: { id: subscriberId, publicationId: sequence.publicationId },
      select: { id: true, status: true },
    });

    if (!subscriber) {
      return NextResponse.json(
        { error: "Subscriber not found in this publication" },
        { status: 404 }
      );
    }

    // Prevent duplicate enrollments
    const existing = await prisma.dripEnrollment.findUnique({
      where: {
        subscriberId_sequenceId: { subscriberId, sequenceId },
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Subscriber is already enrolled in this sequence" },
        { status: 409 }
      );
    }

    const firstStep = await prisma.dripStep.findFirst({
      where: { sequenceId },
      orderBy: { stepNumber: "asc" },
      select: { stepNumber: true, delayDays: true },
    });

    const enrollment = await prisma.dripEnrollment.create({
      data: {
        subscriberId,
        sequenceId,
        currentStep: firstStep?.stepNumber ?? 1,
      },
    });

    // Enqueue the first drip step (with optional initial delay)
    if (firstStep) {
      try {
        const delayMs = firstStep.delayDays * 24 * 60 * 60 * 1000;
        await enqueueDripStep({ enrollmentId: enrollment.id }, delayMs);
      } catch (queueError) {
        // Log but don't fail — enrollment is recorded, job will need manual enqueue
        console.warn("[Drip] Queue unavailable; enrollment created without job:", queueError);
      }
    }

    return NextResponse.json({ enrollment }, { status: 201 });
  } catch (error) {
    console.error("Error enrolling subscriber in drip sequence:", error);
    return NextResponse.json(
      { error: "Failed to enroll subscriber" },
      { status: 500 }
    );
  }
}
