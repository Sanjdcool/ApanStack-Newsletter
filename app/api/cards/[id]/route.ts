import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session-cache";
import { canEditCard } from "@/lib/authz";
import prisma from "@/lib/prisma";
import type { CardType } from "@prisma/client";

const CARD_TYPES: CardType[] = [
  "MENTORSHIP",
  "PROJECT",
  "OPEN_TO_WORK",
  "PRODUCT",
  "COMMUNITY",
  "CUSTOM",
];

function isSafeUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    const scheme = parsed.protocol.toLowerCase();
    if (["javascript:", "data:", "vbscript:"].includes(scheme)) return false;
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

// PATCH /api/cards/[id] — update card
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    await canEditCard(session.user.id, id);

    const body = (await req.json()) as {
      type?: string;
      title?: string;
      description?: string;
      ctaLabel?: string;
      ctaUrl?: string;
      price?: string;
      isActive?: boolean;
    };

    // Validate if provided
    if (body.type !== undefined && !CARD_TYPES.includes(body.type as CardType)) {
      return NextResponse.json(
        { error: `type must be one of: ${CARD_TYPES.join(", ")}` },
        { status: 400 }
      );
    }
    if (body.title !== undefined && body.title.trim().length === 0) {
      return NextResponse.json({ error: "title cannot be empty" }, { status: 400 });
    }
    if (body.title && body.title.length > 60) {
      return NextResponse.json({ error: "title must be 60 characters or fewer" }, { status: 400 });
    }
    if (body.description && body.description.length > 120) {
      return NextResponse.json(
        { error: "description must be 120 characters or fewer" },
        { status: 400 }
      );
    }
    if (body.ctaLabel !== undefined && body.ctaLabel.trim().length === 0) {
      return NextResponse.json({ error: "ctaLabel cannot be empty" }, { status: 400 });
    }
    if (body.ctaLabel && body.ctaLabel.length > 25) {
      return NextResponse.json(
        { error: "ctaLabel must be 25 characters or fewer" },
        { status: 400 }
      );
    }
    if (body.ctaUrl !== undefined && !isSafeUrl(body.ctaUrl)) {
      return NextResponse.json({ error: "ctaUrl must be a valid, safe URL" }, { status: 400 });
    }

    const updated = await prisma.contextualCard.update({
      where: { id },
      data: {
        ...(body.type !== undefined && { type: body.type as CardType }),
        ...(body.title !== undefined && { title: body.title.trim() }),
        ...(body.description !== undefined && { description: body.description.trim() || null }),
        ...(body.ctaLabel !== undefined && { ctaLabel: body.ctaLabel.trim() }),
        ...(body.ctaUrl !== undefined && { ctaUrl: body.ctaUrl.trim() }),
        ...(body.price !== undefined && { price: body.price?.trim() || null }),
        ...(body.isActive !== undefined && { isActive: body.isActive }),
      },
    });

    return NextResponse.json({ card: updated });
  } catch (err) {
    if (err instanceof Response) return err as NextResponse;
    console.error("[cards/[id]] PATCH error:", err);
    return NextResponse.json({ error: "Failed to update card" }, { status: 500 });
  }
}

// DELETE /api/cards/[id] — delete card
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    await canEditCard(session.user.id, id);

    await prisma.contextualCard.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (err) {
    if (err instanceof Response) return err as NextResponse;
    console.error("[cards/[id]] DELETE error:", err);
    return NextResponse.json({ error: "Failed to delete card" }, { status: 500 });
  }
}
