import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/session-cache";
import { requirePublication } from "@/lib/authz";

interface Params {
  params: Promise<{ id: string }>;
}

// POST /api/drip/sequences/[id]/steps — add a step to a sequence
export async function POST(request: NextRequest, { params }: Params) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: sequenceId } = await params;
    const body = await request.json();
    const { delayDays, subject, htmlContent } = body;

    if (!subject || !htmlContent) {
      return NextResponse.json(
        { error: "subject and htmlContent are required" },
        { status: 400 }
      );
    }

    if (typeof delayDays !== "number" || delayDays < 0) {
      return NextResponse.json(
        { error: "delayDays must be a non-negative number" },
        { status: 400 }
      );
    }

    const sequence = await prisma.dripSequence.findUnique({
      where: { id: sequenceId },
      select: { publicationId: true },
    });

    if (!sequence) {
      return NextResponse.json({ error: "Sequence not found" }, { status: 404 });
    }

    await requirePublication(session.user.id, sequence.publicationId);

    // Auto-assign next step number
    const lastStep = await prisma.dripStep.findFirst({
      where: { sequenceId },
      orderBy: { stepNumber: "desc" },
      select: { stepNumber: true },
    });
    const nextStepNumber = (lastStep?.stepNumber ?? 0) + 1;

    const step = await prisma.dripStep.create({
      data: {
        sequenceId,
        stepNumber: nextStepNumber,
        delayDays,
        subject: subject.trim(),
        htmlContent,
      },
    });

    return NextResponse.json({ step }, { status: 201 });
  } catch (error) {
    console.error("Error creating drip step:", error);
    return NextResponse.json(
      { error: "Failed to create drip step" },
      { status: 500 }
    );
  }
}

// GET /api/drip/sequences/[id]/steps — list steps in order
export async function GET(request: NextRequest, { params }: Params) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: sequenceId } = await params;

    const sequence = await prisma.dripSequence.findUnique({
      where: { id: sequenceId },
      select: { publicationId: true },
    });

    if (!sequence) {
      return NextResponse.json({ error: "Sequence not found" }, { status: 404 });
    }

    await requirePublication(session.user.id, sequence.publicationId);

    const steps = await prisma.dripStep.findMany({
      where: { sequenceId },
      orderBy: { stepNumber: "asc" },
    });

    return NextResponse.json({ steps });
  } catch (error) {
    console.error("Error listing drip steps:", error);
    return NextResponse.json(
      { error: "Failed to fetch drip steps" },
      { status: 500 }
    );
  }
}

// DELETE /api/drip/sequences/[id]/steps?stepId=X — remove a step and reorder
export async function DELETE(request: NextRequest, { params }: Params) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: sequenceId } = await params;
    const { searchParams } = new URL(request.url);
    const stepId = searchParams.get("stepId");

    if (!stepId) {
      return NextResponse.json({ error: "stepId is required" }, { status: 400 });
    }

    const sequence = await prisma.dripSequence.findUnique({
      where: { id: sequenceId },
      select: { publicationId: true },
    });

    if (!sequence) {
      return NextResponse.json({ error: "Sequence not found" }, { status: 404 });
    }

    await requirePublication(session.user.id, sequence.publicationId);

    const step = await prisma.dripStep.findFirst({
      where: { id: stepId, sequenceId },
    });

    if (!step) {
      return NextResponse.json({ error: "Step not found" }, { status: 404 });
    }

    await prisma.dripStep.delete({ where: { id: stepId } });

    // Reorder remaining steps so stepNumbers are contiguous
    const remaining = await prisma.dripStep.findMany({
      where: { sequenceId },
      orderBy: { stepNumber: "asc" },
    });

    await Promise.all(
      remaining.map((s, index) =>
        s.stepNumber !== index + 1
          ? prisma.dripStep.update({
              where: { id: s.id },
              data: { stepNumber: index + 1 },
            })
          : Promise.resolve()
      )
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting drip step:", error);
    return NextResponse.json(
      { error: "Failed to delete drip step" },
      { status: 500 }
    );
  }
}
