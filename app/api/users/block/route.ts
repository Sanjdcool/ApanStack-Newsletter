import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/session-cache";

// POST - Block a user
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { blockedEmail, blockedUserId, blockerEmail } = body;

    const session = await getSession();
    const userId = session?.user?.id;

    if (!userId && !blockerEmail) {
      return NextResponse.json(
        { error: "Must be logged in or provide email to block" },
        { status: 400 }
      );
    }

    if (!blockedEmail && !blockedUserId) {
      return NextResponse.json(
        { error: "Must specify user to block" },
        { status: 400 }
      );
    }

    // Check if already blocked
    const existingBlock = await prisma.userBlock.findFirst({
      where: {
        OR: [
          {
            blockerUserId: userId || undefined,
            blockedUserId: blockedUserId || undefined,
          },
          {
            blockerUserId: userId || undefined,
            blockedEmail: blockedEmail || undefined,
          },
          {
            blockerEmail: blockerEmail || undefined,
            blockedEmail: blockedEmail || undefined,
          },
        ],
      },
    });

    if (existingBlock) {
      // Unblock
      await prisma.userBlock.delete({
        where: { id: existingBlock.id },
      });
      return NextResponse.json({ blocked: false, message: "Unblocked" });
    }

    // Create block
    await prisma.userBlock.create({
      data: {
        blockerUserId: userId || null,
        blockerEmail: !userId ? blockerEmail : null,
        blockedUserId: blockedUserId || null,
        blockedEmail: blockedEmail || null,
      },
    });

    return NextResponse.json({ blocked: true, message: "User blocked" });
  } catch (error) {
    console.error("Error blocking user:", error);
    return NextResponse.json(
      { error: "Failed to block user" },
      { status: 500 }
    );
  }
}
