import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// GET /api/users/[username]/cards
// Public endpoint — returns active contextual cards for a creator's profile.
// Used by the post view sidebar and the public profile page.

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ username: string }> }
) {
  try {
    const { username } = await params;

    // Look up user by name (username field in this app is `name`)
    const user = await prisma.user.findFirst({
      where: { name: username },
      select: { id: true, showContextualCards: true },
    });

    if (!user) {
      return NextResponse.json({ cards: [] });
    }

    // Respect the creator's preference to hide cards
    if (!user.showContextualCards) {
      return NextResponse.json({ cards: [] });
    }

    const cards = await prisma.contextualCard.findMany({
      where: { userId: user.id, isActive: true },
      select: {
        id: true,
        type: true,
        title: true,
        description: true,
        ctaLabel: true,
        ctaUrl: true,
        price: true,
        sortOrder: true,
      },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      take: 4,
    });

    return NextResponse.json({ cards });
  } catch (error) {
    console.error("[users/[username]/cards] GET error:", error);
    return NextResponse.json({ cards: [] });
  }
}
