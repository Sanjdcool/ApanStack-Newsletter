import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

// PATCH /api/sponsorships/[id]/deliver
// Creator marks a confirmed sponsorship as delivered
export async function PATCH(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const sponsorship = await prisma.sponsorship.findUnique({
    where: { id },
    include: {
      slot: {
        include: {
          publication: { select: { userId: true } },
        },
      },
    },
  });

  if (!sponsorship) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (sponsorship.slot.publication.userId !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (sponsorship.status !== "CONFIRMED") {
    return NextResponse.json({ error: "Can only deliver a CONFIRMED sponsorship" }, { status: 409 });
  }
  const updated = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    const s = await tx.sponsorship.update({
      where: { id },
      data: { status: "DELIVERED", paidAt: new Date() },
    });
    await tx.sponsorshipSlot.update({
      where: { id: sponsorship.slotId },
      data: { status: "DELIVERED" },
    });
    return s;
  });

  return NextResponse.json({ sponsorship: updated });
}
