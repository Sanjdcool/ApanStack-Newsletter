import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import type { Prisma } from "@prisma/client";
import { z } from "zod";

const inquireSchema = z.object({
  slotId: z.string().min(1),
  sponsorName: z.string().min(1).max(200),
  sponsorEmail: z.string().email(),
  adCopy: z.string().min(1).max(2000),
  adUrl: z.string().url().optional(),
});

// POST /api/sponsorships/inquire
// A sponsor submits an inquiry for an available slot (public endpoint)
export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = inquireSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
  }

  const { slotId, sponsorName, sponsorEmail, adCopy, adUrl } = parsed.data;

  // Verify slot is AVAILABLE
  const slot = await prisma.sponsorshipSlot.findUnique({
    where: { id: slotId },
    select: { id: true, status: true, price: true },
  });

  if (!slot) {
    return NextResponse.json({ error: "Slot not found" }, { status: 404 });
  }
  if (slot.status !== "AVAILABLE") {
    return NextResponse.json({ error: "Slot is not available" }, { status: 409 });
  }

  // Create sponsorship + set slot to PENDING in a transaction
  const sponsorship = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    const s = await tx.sponsorship.create({
      data: {
        slotId,
        sponsorName,
        sponsorEmail,
        adCopy,
        adUrl,
        price: slot.price,
        status: "PENDING",
      },
    });
    await tx.sponsorshipSlot.update({
      where: { id: slotId },
      data: { status: "PENDING" },
    });
    return s;
  });

  return NextResponse.json({ sponsorship }, { status: 201 });
}
