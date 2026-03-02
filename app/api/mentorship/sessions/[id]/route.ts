import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session-cache";
import prisma from "@/lib/prisma";

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET - Get session details
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const mentorSession = await prisma.mentorshipSession.findUnique({
      where: { id },
      include: {
        mentor: {
          include: {
            user: {
              select: { id: true, name: true, image: true, email: true },
            },
          },
        },
        mentee: {
          include: {
            user: {
              select: { id: true, name: true, image: true, email: true },
            },
          },
        },
        review: true,
        groupProgram: true,
      },
    });

    if (!mentorSession) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    // Check if user is participant
    const isMentor = mentorSession.mentor.user.id === session.user.id;
    const isMentee = mentorSession.mentee.user.id === session.user.id;

    if (!isMentor && !isMentee) {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }

    return NextResponse.json({ session: mentorSession, isMentor, isMentee });
  } catch (error) {
    console.error("Error fetching session:", error);
    return NextResponse.json(
      { error: "Failed to fetch session" },
      { status: 500 }
    );
  }
}

// PUT - Update session (confirm, reschedule, add notes, etc.)
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const mentorSession = await prisma.mentorshipSession.findUnique({
      where: { id },
      include: {
        mentor: {
          include: {
            user: { select: { id: true } },
          },
        },
        mentee: {
          include: {
            user: { select: { id: true } },
          },
        },
      },
    });

    if (!mentorSession) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    const isMentor = mentorSession.mentor.user.id === session.user.id;
    const isMentee = mentorSession.mentee.user.id === session.user.id;

    if (!isMentor && !isMentee) {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }

    const body = await request.json();
    const {
      status,
      scheduledAt,
      meetingUrl,
      meetingPlatform,
      mentorNotes,
      menteeNotes,
      recordingUrl,
      resourceLinks,
    } = body;

    // Build update data based on role
    const updateData: any = {};

    // Mentor-only updates
    if (isMentor) {
      if (status === "CONFIRMED" || status === "CANCELLED") {
        updateData.status = status;
        if (status === "CANCELLED") {
          updateData.cancelledAt = new Date();
          updateData.cancelledBy = "mentor";
        }
      }
      if (meetingUrl !== undefined) updateData.meetingUrl = meetingUrl;
      if (meetingPlatform !== undefined) updateData.meetingPlatform = meetingPlatform;
      if (mentorNotes !== undefined) updateData.mentorNotes = mentorNotes;
      if (recordingUrl !== undefined) updateData.recordingUrl = recordingUrl;
      if (resourceLinks !== undefined) updateData.resourceLinks = resourceLinks;
    }

    // Mentee-only updates
    if (isMentee) {
      if (status === "CANCELLED") {
        updateData.status = status;
        updateData.cancelledAt = new Date();
        updateData.cancelledBy = "mentee";
      }
      if (menteeNotes !== undefined) updateData.menteeNotes = menteeNotes;
    }

    // Both can reschedule (if pending)
    if (scheduledAt && mentorSession.status === "PENDING") {
      updateData.scheduledAt = new Date(scheduledAt);
      updateData.status = "RESCHEDULED";
    }

    // Mark as completed (mentor only, if confirmed and past)
    if (isMentor && status === "COMPLETED" && mentorSession.status === "CONFIRMED") {
      updateData.status = "COMPLETED";

      // Update stats
      await Promise.all([
        prisma.mentorProfile.update({
          where: { id: mentorSession.mentorId },
          data: {
            totalSessions: { increment: 1 },
            totalHours: { increment: mentorSession.duration / 60 },
          },
        }),
        prisma.menteeProfile.update({
          where: { id: mentorSession.menteeId },
          data: {
            totalSessions: { increment: 1 },
            totalHours: { increment: mentorSession.duration / 60 },
          },
        }),
      ]);
    }

    const updated = await prisma.mentorshipSession.update({
      where: { id },
      data: updateData,
      include: {
        mentor: {
          include: {
            user: { select: { id: true, name: true, image: true } },
          },
        },
        mentee: {
          include: {
            user: { select: { id: true, name: true, image: true } },
          },
        },
      },
    });

    return NextResponse.json({ session: updated });
  } catch (error) {
    console.error("Error updating session:", error);
    return NextResponse.json(
      { error: "Failed to update session" },
      { status: 500 }
    );
  }
}
