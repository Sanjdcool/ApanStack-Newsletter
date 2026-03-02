import { NextResponse } from "next/server";
import { getSession } from "@/lib/session-cache";
import prisma from "@/lib/prisma";
import { sendEmail, getWelcomeEmailTemplate } from "@/lib/email";
import { publicSubscriberSelect } from "@/lib/selects";

export async function GET(request: Request) {
  try {
    const session = await getSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const publicationId = searchParams.get("publicationId");

    if (!publicationId) {
      return NextResponse.json(
        { error: "Publication ID is required" },
        { status: 400 }
      );
    }

    // Verify user owns the publication
    const publication = await prisma.publication.findFirst({
      where: {
        id: publicationId,
        userId: session.user.id,
      },
    });

    if (!publication) {
      return NextResponse.json(
        { error: "Publication not found" },
        { status: 404 }
      );
    }

    const subscribers = await prisma.subscriber.findMany({
      where: { publicationId, deletedAt: null },
      select: publicSubscriberSelect,
      orderBy: { subscribedAt: "desc" },
    });

    return NextResponse.json(subscribers);
  } catch (error) {
    console.error("Error fetching subscribers:", error);
    return NextResponse.json(
      { error: "Failed to fetch subscribers" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { publicationId, email, firstName, lastName } = body;

    if (!publicationId || !email) {
      return NextResponse.json(
        { error: "Publication ID and email are required" },
        { status: 400 }
      );
    }

    // Verify user owns the publication
    const publication = await prisma.publication.findFirst({
      where: {
        id: publicationId,
        userId: session.user.id,
      },
    });

    if (!publication) {
      return NextResponse.json(
        { error: "Publication not found" },
        { status: 404 }
      );
    }

    // Check if subscriber already exists
    const existingSubscriber = await prisma.subscriber.findUnique({
      where: {
        publicationId_email: {
          publicationId,
          email,
        },
      },
    });

    if (existingSubscriber) {
      return NextResponse.json(
        { error: "Subscriber already exists" },
        { status: 400 }
      );
    }

    const subscriber = await prisma.subscriber.create({
      data: {
        publicationId,
        email,
        firstName,
        lastName,
        confirmedAt: new Date(),
      },
    });

    // Send welcome email
    const emailContent = getWelcomeEmailTemplate(
      firstName || email,
      publication.name
    );
    
    await sendEmail({
      to: email,
      subject: `Welcome to ${publication.name}!`,
      html: emailContent,
    });

    return NextResponse.json(subscriber, { status: 201 });
  } catch (error) {
    console.error("Error creating subscriber:", error);
    return NextResponse.json(
      { error: "Failed to create subscriber" },
      { status: 500 }
    );
  }
}

