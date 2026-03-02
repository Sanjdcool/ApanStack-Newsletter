import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session-cache";
import prisma from "@/lib/prisma";

// POST /api/cards/reorder
// Body: { order: string[] }  — array of card IDs in desired order
// Updates sortOrder for each card belonging to the current user.

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { order } = (await req.json()) as { order?: string[] };

    if (!Array.isArray(order) || order.length === 0) {
      return NextResponse.json(
        { error: "order must be a non-empty array of card IDs" },
        { status: 400 }
      );
    }

    // Verify all given IDs belong to the current user
    const ownedCards = await prisma.contextualCard.findMany({
      where: { userId: session.user.id, id: { in: order } },
      select: { id: true },
    });

    const ownedIds = new Set(ownedCards.map((c) => c.id));
    const unauthorized = order.filter((id) => !ownedIds.has(id));
    if (unauthorized.length > 0) {
      return NextResponse.json(
        { error: "One or more card IDs do not belong to you" },
        { status: 403 }
      );
    }

    // Update sortOrder for each card
    await prisma.$transaction(
      order.map((id, index) =>
        prisma.contextualCard.update({
          where: { id },
          data: { sortOrder: index },
        })
      )
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[cards/reorder] POST error:", error);
    return NextResponse.json({ error: "Failed to reorder cards" }, { status: 500 });
  }
}
