import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/session-cache";

// POST - Mute a user
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { mutedEmail, mutedUserId, muterEmail } = body;

    const session = await getSession();
    const userId = session?.user?.id;

    if (!userId && !muterEmail) {
      return NextResponse.json(
        { error: "Must be logged in or provide email to mute" },
        { status: 400 }
      );
    }

    if (!mutedEmail && !mutedUserId) {
      return NextResponse.json(
        { error: "Must specify user to mute" },
        { status: 400 }
      );
    }

    // Check if already muted
    const existingMute = await prisma.userMute.findFirst({
      where: {
        OR: [
          {
            muterUserId: userId || undefined,
            mutedUserId: mutedUserId || undefined,
          },
          {
            muterUserId: userId || undefined,
            mutedEmail: mutedEmail || undefined,
          },
          {
            muterEmail: muterEmail || undefined,
            mutedEmail: mutedEmail || undefined,
          },
        ],
      },
    });

    if (existingMute) {
      // Unmute
      await prisma.userMute.delete({
        where: { id: existingMute.id },
      });
      return NextResponse.json({ muted: false, message: "Unmuted" });
    }

    // Create mute
    await prisma.userMute.create({
      data: {
        muterUserId: userId || null,
        muterEmail: !userId ? muterEmail : null,
        mutedUserId: mutedUserId || null,
        mutedEmail: mutedEmail || null,
      },
    });

    return NextResponse.json({ muted: true, message: "User muted" });
  } catch (error) {
    console.error("Error muting user:", error);
    return NextResponse.json(
      { error: "Failed to mute user" },
      { status: 500 }
    );
  }
}
