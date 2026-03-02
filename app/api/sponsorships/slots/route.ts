import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { z } from "zod";

const createSlotSchema = z.object({
  publicationId: z.string().min(1),
  slotDate: z.string().datetime(),
  price: z.number().positive(),
  description: z.string().optional(),
});

// GET /api/sponsorships/slots?publicationId=xxx
// Returns all slots for a publication (creator view includes all statuses)
export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const publicationId = searchParams.get("publicationId");
  if (!publicationId) {
    return NextResponse.json({ error: "publicationId required" }, { status: 400 });
  }

  // Verify ownership
  const publication = await prisma.publication.findUnique({
    where: { id: publicationId },
    select: { userId: true },
  });
  if (!publication || publication.userId !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const slots = await prisma.sponsorshipSlot.findMany({
    where: { publicationId },
    include: { sponsorship: true },
    orderBy: { slotDate: "asc" },
  });

  return NextResponse.json({ slots });
}

// POST /api/sponsorships/slots
// Creator creates a new sponsorship slot
export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = createSlotSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
  }

  const { publicationId, slotDate, price, description } = parsed.data;

  // Verify ownership
  const publication = await prisma.publication.findUnique({
    where: { id: publicationId },
    select: { userId: true },
  });
  if (!publication || publication.userId !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const slot = await prisma.sponsorshipSlot.create({
    data: {
      publicationId,
      slotDate: new Date(slotDate),
      price,
      description,
    },
  });

  return NextResponse.json({ slot }, { status: 201 });
}
