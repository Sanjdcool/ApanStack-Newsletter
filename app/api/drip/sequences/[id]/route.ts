import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/session-cache";
import { requirePublication } from "@/lib/authz";

interface Params {
  params: Promise<{ id: string }>;
}

// PATCH /api/drip/sequences/[id] — update name, isActive, triggerOn
export async function PATCH(request: NextRequest, { params }: Params) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const { name, isActive, triggerOn } = body;

    const existing = await prisma.dripSequence.findUnique({
      where: { id },
      select: { publicationId: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Sequence not found" }, { status: 404 });
    }

    await requirePublication(session.user.id, existing.publicationId);

    const validTriggers = ["subscribe", "tag", "manual"];
    const updates: Record<string, unknown> = {};
    if (typeof name === "string" && name.trim()) updates.name = name.trim();
    if (typeof isActive === "boolean") updates.isActive = isActive;
    if (triggerOn && validTriggers.includes(triggerOn)) updates.triggerOn = triggerOn;

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { error: "No valid fields to update" },
        { status: 400 }
      );
    }

    const sequence = await prisma.dripSequence.update({
      where: { id },
      data: updates,
      include: {
        steps: { orderBy: { stepNumber: "asc" } },
        _count: { select: { enrollments: true } },
      },
    });

    return NextResponse.json({ sequence });
  } catch (error) {
    console.error("Error updating drip sequence:", error);
    return NextResponse.json(
      { error: "Failed to update drip sequence" },
      { status: 500 }
    );
  }
}

// DELETE /api/drip/sequences/[id] — delete sequence + all steps + enrollments
export async function DELETE(request: NextRequest, { params }: Params) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const existing = await prisma.dripSequence.findUnique({
      where: { id },
      select: { publicationId: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Sequence not found" }, { status: 404 });
    }

    await requirePublication(session.user.id, existing.publicationId);

    // Cascade: enrollments and steps are deleted by Prisma onDelete if set,
    // but our schema uses default Restrict — delete manually in order
    await prisma.dripEnrollment.deleteMany({ where: { sequenceId: id } });
    await prisma.dripStep.deleteMany({ where: { sequenceId: id } });
    await prisma.dripSequence.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting drip sequence:", error);
    return NextResponse.json(
      { error: "Failed to delete drip sequence" },
      { status: 500 }
    );
  }
}
