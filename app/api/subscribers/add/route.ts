import { NextResponse } from "next/server";
import { getSession } from "@/lib/session-cache";
import prisma from "@/lib/prisma";
import { sendEmail, getWelcomeEmailTemplate } from "@/lib/email";

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { email, firstName, lastName, status } = body;

    if (!email) {
      return NextResponse.json(
        { error: "Email is required" },
        { status: 400 }
      );
    }

    // Get or create user's default publication
    let publication = await prisma.publication.findFirst({
      where: { userId: session.user.id! },
    });

    // If no publication exists, create a default one
    if (!publication) {
      publication = await prisma.publication.create({
        data: {
          userId: session.user.id!,
          name: `${session.user.name || "My"} Newsletter`,
          slug: `newsletter-${Date.now()}`,
          description: "My newsletter publication",
        },
      });
    }

    // Check if subscriber already exists
    const existingSubscriber = await prisma.subscriber.findUnique({
      where: {
        publicationId_email: {
          publicationId: publication.id,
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

    // Determine subscriber status
    const subscriberStatus: "ACTIVE" | "UNSUBSCRIBED" = status === "active" ? "ACTIVE" : "ACTIVE";
    const confirmedAt = status === "active" ? new Date() : null;

    const subscriber = await prisma.subscriber.create({
      data: {
        publicationId: publication.id,
        email,
        firstName: firstName || null,
        lastName: lastName || null,
        status: subscriberStatus,
        confirmedAt,
      },
    });

    // Send welcome email if active
    if (status === "active") {
      try {
        const emailContent = getWelcomeEmailTemplate(
          firstName || email,
          publication.name
        );
        
        await sendEmail({
          to: email,
          subject: `Welcome to ${publication.name}!`,
          html: emailContent,
        });
      } catch (emailError) {
        console.error("Failed to send welcome email:", emailError);
        // Don't fail the request if email fails
      }
    }

    return NextResponse.json(subscriber, { status: 201 });
  } catch (error) {
    console.error("Error adding subscriber:", error);
    return NextResponse.json(
      { error: "Failed to add subscriber" },
      { status: 500 }
    );
  }
}

