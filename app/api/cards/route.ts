import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session-cache";
import { checkLimit } from "@/lib/authz";
import prisma from "@/lib/prisma";
import type { CardType } from "@prisma/client";

// ---------------------------------------------------------------------------
// Shared validation
// ---------------------------------------------------------------------------

const CARD_TYPES: CardType[] = [
  "MENTORSHIP",
  "PROJECT",
  "OPEN_TO_WORK",
  "PRODUCT",
  "COMMUNITY",
  "CUSTOM",
];

/** Blocks javascript:, data:, and vbscript: URIs to prevent XSS. */
function isSafeUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    const scheme = parsed.protocol.toLowerCase();
    if (["javascript:", "data:", "vbscript:"].includes(scheme)) return false;
    // In production, block localhost/private IPs (SSRF guard)
    if (process.env.NODE_ENV === "production") {
      const host = parsed.hostname.toLowerCase();
      if (
        host === "localhost" ||
        host === "127.0.0.1" ||
        host.startsWith("192.168.") ||
        host.startsWith("10.") ||
        host.endsWith(".internal")
      ) {
        return false;
      }
    }
    return true;
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------
// GET /api/cards — current user's cards
// ---------------------------------------------------------------------------

export async function GET() {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const cards = await prisma.contextualCard.findMany({
      where: { userId: session.user.id },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });

    return NextResponse.json({ cards });
  } catch (error) {
    console.error("[cards] GET error:", error);
    return NextResponse.json({ error: "Failed to fetch cards" }, { status: 500 });
  }
}

// ---------------------------------------------------------------------------
// POST /api/cards — create a new card (with tier limit enforcement)
// ---------------------------------------------------------------------------

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await req.json()) as {
      type?: string;
      title?: string;
      description?: string;
      ctaLabel?: string;
      ctaUrl?: string;
      price?: string;
      isActive?: boolean;
    };

    // ── Validate required fields ───────────────────────────────────────────
    if (!body.type || !CARD_TYPES.includes(body.type as CardType)) {
      return NextResponse.json(
        { error: `type must be one of: ${CARD_TYPES.join(", ")}` },
        { status: 400 }
      );
    }
    if (!body.title || body.title.trim().length === 0) {
      return NextResponse.json({ error: "title is required" }, { status: 400 });
    }
    if (body.title.length > 60) {
      return NextResponse.json(
        { error: "title must be 60 characters or fewer" },
        { status: 400 }
      );
    }
    if (body.description && body.description.length > 120) {
      return NextResponse.json(
        { error: "description must be 120 characters or fewer" },
        { status: 400 }
      );
    }
    if (!body.ctaLabel || body.ctaLabel.trim().length === 0) {
      return NextResponse.json({ error: "ctaLabel is required" }, { status: 400 });
    }
    if (body.ctaLabel.length > 25) {
      return NextResponse.json(
        { error: "ctaLabel must be 25 characters or fewer" },
        { status: 400 }
      );
    }
    if (!body.ctaUrl || body.ctaUrl.trim().length === 0) {
      return NextResponse.json({ error: "ctaUrl is required" }, { status: 400 });
    }
    if (!isSafeUrl(body.ctaUrl)) {
      return NextResponse.json(
        { error: "ctaUrl must be a valid, safe URL" },
        { status: 400 }
      );
    }

    // ── Enforce tier card limit ────────────────────────────────────────────
    const activeCardCount = await prisma.contextualCard.count({
      where: { userId: session.user.id, isActive: true },
    });

    const limitCheck = await checkLimit(
      session.user.id,
      "maxContextualCards",
      activeCardCount
    );

    if (!limitCheck.allowed) {
      return NextResponse.json(
        {
          error: "upgrade_required",
          message: `Your plan allows ${limitCheck.limit} active cards. Upgrade to PRO for more.`,
          currentTier: limitCheck.tier,
          limit: limitCheck.limit,
        },
        { status: 403 }
      );
    }

    // ── Assign sortOrder ──────────────────────────────────────────────────
    const maxOrder = await prisma.contextualCard.aggregate({
      where: { userId: session.user.id },
      _max: { sortOrder: true },
    });
    const nextOrder = (maxOrder._max.sortOrder ?? -1) + 1;

    const card = await prisma.contextualCard.create({
      data: {
        userId: session.user.id,
        type: body.type as CardType,
        title: body.title.trim(),
        description: body.description?.trim() || null,
        ctaLabel: body.ctaLabel.trim(),
        ctaUrl: body.ctaUrl.trim(),
        price: body.price?.trim() || null,
        isActive: body.isActive ?? true,
        sortOrder: nextOrder,
      },
    });

    return NextResponse.json({ card }, { status: 201 });
  } catch (error) {
    console.error("[cards] POST error:", error);
    return NextResponse.json({ error: "Failed to create card" }, { status: 500 });
  }
}
