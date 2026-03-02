import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session-cache";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

// POST - Subscribe to a mentorship plan
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: planId } = await params;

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

    // Get the plan
    const plan = await prisma.mentorshipPlan.findUnique({
      where: { id: planId },
      include: { mentor: true },
    });

    if (!plan) {
      return NextResponse.json(
        { error: "Plan not found" },
        { status: 404 }
      );
    }

    if (!plan.isPublished) {
      return NextResponse.json(
        { error: "This plan is not available" },
        { status: 400 }
      );
    }

    // Check if user is the mentor
    if (plan.mentor.userId === session.user.id) {
      return NextResponse.json(
        { error: "You cannot subscribe to your own plan" },
        { status: 400 }
      );
    }

    // Check if already subscribed
    const existingSubscription = await prisma.mentorshipPlanSubscription.findFirst({
      where: {
        planId,
        menteeId: menteeProfile.id,
        status: { in: ["PENDING", "ACTIVE"] },
      },
    });

    if (existingSubscription) {
      return NextResponse.json(
        { error: "You already have an active subscription to this plan" },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { paymentId, startDate } = body;

    // Calculate end date
    const start = startDate ? new Date(startDate) : new Date();
    const end = new Date(start);
    end.setDate(end.getDate() + plan.durationWeeks * 7);

    // Create subscription
    const subscription = await prisma.mentorshipPlanSubscription.create({
      data: {
        planId,
        menteeId: menteeProfile.id,
        status: paymentId ? "ACTIVE" : "PENDING",
        startedAt: start,
        expectedEndDate: end,
        isPaid: !!paymentId,
        stripePaymentId: paymentId || null,
        paidAt: paymentId ? new Date() : null,
        sessionsUsed: 0,
        currentMilestone: 0,
      },
      include: {
        plan: {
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

    // Update plan subscriber count
    await prisma.mentorshipPlan.update({
      where: { id: planId },
      data: { subscriberCount: { increment: 1 } },
    });

    return NextResponse.json({ subscription }, { status: 201 });
  } catch (error) {
    console.error("Error subscribing to plan:", error);
    return NextResponse.json(
      { error: "Failed to subscribe to plan" },
      { status: 500 }
    );
  }
}
