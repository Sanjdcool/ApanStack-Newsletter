import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// POST /api/cards/[id]/click
// Increments clickCount for a card. Public — no auth required.
// Simple in-memory rate limiting is not feasible in serverless; we rely on
// the DB write being cheap and accept potential overcounting from bots.
// A Redis-backed rate limiter (Sprint 02) should be added before production.

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Verify the card exists and is active before incrementing
    const card = await prisma.contextualCard.findUnique({
      where: { id },
      select: { id: true, isActive: true },
    });

    if (!card || !card.isActive) {
      return NextResponse.json({ error: "Card not found" }, { status: 404 });
    }

    await prisma.contextualCard.update({
      where: { id },
      data: { clickCount: { increment: 1 } },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[cards/[id]/click] POST error:", error);
    return NextResponse.json({ error: "Failed to record click" }, { status: 500 });
  }
}
