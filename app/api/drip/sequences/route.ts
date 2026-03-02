import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/session-cache";
import { requirePublication } from "@/lib/authz";

// POST /api/drip/sequences — create a new drip sequence
export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { publicationId, name, triggerOn } = body;

    if (!publicationId || !name) {
      return NextResponse.json(
        { error: "publicationId and name are required" },
        { status: 400 }
      );
    }

    const validTriggers = ["subscribe", "tag", "manual"];
    const trigger = triggerOn && validTriggers.includes(triggerOn) ? triggerOn : "manual";

    await requirePublication(session.user.id, publicationId);

    const sequence = await prisma.dripSequence.create({
      data: {
        publicationId,
        name: name.trim(),
        triggerOn: trigger,
        isActive: false, // Start inactive — activate once steps are added
      },
      include: {
        steps: { orderBy: { stepNumber: "asc" } },
        _count: { select: { enrollments: true } },
      },
    });

    return NextResponse.json({ sequence }, { status: 201 });
  } catch (error) {
    console.error("Error creating drip sequence:", error);
    return NextResponse.json(
      { error: "Failed to create drip sequence" },
      { status: 500 }
    );
  }
}

// GET /api/drip/sequences?publicationId=X — list all sequences for a publication
export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const publicationId = searchParams.get("publicationId");

    if (!publicationId) {
      return NextResponse.json(
        { error: "publicationId is required" },
        { status: 400 }
      );
    }

    await requirePublication(session.user.id, publicationId);

    const sequences = await prisma.dripSequence.findMany({
      where: { publicationId },
      include: {
        steps: { orderBy: { stepNumber: "asc" } },
        _count: { select: { enrollments: true } },
      },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json({ sequences });
  } catch (error) {
    console.error("Error listing drip sequences:", error);
    return NextResponse.json(
      { error: "Failed to fetch drip sequences" },
      { status: 500 }
    );
  }
}
