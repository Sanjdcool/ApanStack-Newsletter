import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session-cache";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

// POST - Enroll in a group program
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: programId } = await params;

    // Check if user has a mentee profile
    let menteeProfile = await prisma.menteeProfile.findUnique({
      where: { userId: session.user.id },
    });

    // Create mentee profile if not exists
    if (!menteeProfile) {
      menteeProfile = await prisma.menteeProfile.create({
        data: {
          userId: session.user.id,
        },
      });
      await prisma.user.update({
        where: { id: session.user.id },
        data: { isMentee: true },
      });
    }

    // Get the program
    const program = await prisma.groupMentorshipProgram.findUnique({
      where: { id: programId },
      include: {
        _count: { select: { enrollments: true } },
        mentor: true,
      },
    });

    if (!program) {
      return NextResponse.json(
        { error: "Program not found" },
        { status: 404 }
      );
    }

    // Check if program is accepting enrollments
    if (program.status !== "UPCOMING" && program.status !== "ENROLLING") {
      return NextResponse.json(
        { error: "This program is not accepting new enrollments" },
        { status: 400 }
      );
    }

    // Check if program is full
    if (program._count.enrollments >= program.maxParticipants) {
      return NextResponse.json(
        { error: "This program is full" },
        { status: 400 }
      );
    }

    // Check if user is the mentor (mentors can't enroll in their own programs)
    if (program.mentor.userId === session.user.id) {
      return NextResponse.json(
        { error: "You cannot enroll in your own program" },
        { status: 400 }
      );
    }

    // Check if already enrolled
    const existingEnrollment = await prisma.groupProgramEnrollment.findFirst({
      where: {
        programId,
        menteeId: menteeProfile.id,
      },
    });

    if (existingEnrollment) {
      return NextResponse.json(
        { error: "You are already enrolled in this program" },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { paymentId } = body;

    // Create enrollment
    const enrollment = await prisma.groupProgramEnrollment.create({
      data: {
        programId,
        menteeId: menteeProfile.id,
        status: paymentId ? "ACTIVE" : "PENDING",
        isPaid: !!paymentId,
        stripePaymentId: paymentId || null,
        paidAt: paymentId ? new Date() : null,
      },
      include: {
        program: {
          include: {
            mentor: {
              include: {
                user: {
                  select: { id: true, name: true, image: true },
                },
              },
            },
          },
        },
        mentee: {
          include: {
            user: {
              select: { id: true, name: true, image: true },
            },
          },
        },
      },
    });

    return NextResponse.json({ enrollment }, { status: 201 });
  } catch (error) {
    console.error("Error enrolling in program:", error);
    return NextResponse.json(
      { error: "Failed to enroll in program" },
      { status: 500 }
    );
  }
}

// DELETE - Cancel enrollment
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: programId } = await params;

    const menteeProfile = await prisma.menteeProfile.findUnique({
      where: { userId: session.user.id },
    });

    if (!menteeProfile) {
      return NextResponse.json(
        { error: "Mentee profile not found" },
        { status: 404 }
      );
    }

    const enrollment = await prisma.groupProgramEnrollment.findFirst({
      where: {
        programId,
        menteeId: menteeProfile.id,
      },
      include: {
        program: true,
      },
    });

    if (!enrollment) {
      return NextResponse.json(
        { error: "Enrollment not found" },
        { status: 404 }
      );
    }

    // Check if program has started
    if (enrollment.program.status === "ACTIVE" || enrollment.program.status === "COMPLETED") {
      // Mark as withdrawn instead of deleting
      await prisma.groupProgramEnrollment.update({
        where: { id: enrollment.id },
        data: { status: "DROPPED" },
      });

      return NextResponse.json({ 
        success: true, 
        message: "Enrollment marked as withdrawn. Contact support for refund inquiries." 
      });
    }

    // Delete enrollment if program hasn't started
    await prisma.groupProgramEnrollment.delete({
      where: { id: enrollment.id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error canceling enrollment:", error);
    return NextResponse.json(
      { error: "Failed to cancel enrollment" },
      { status: 500 }
    );
  }
}
