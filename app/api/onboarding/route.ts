import { NextResponse } from "next/server";
import { getSession } from "@/lib/session-cache";
import prisma from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const session = await getSession();
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const {
      hasExistingNewsletter,
      previousPlatform,
      emailListSize,
      newsletterName,
      websiteSlug,
      contentTags,
      publishFrequency,
      howHeardAboutUs,
    } = body;

    const normalizedName = (newsletterName ?? "").trim();
    const normalizedSlug = (websiteSlug ?? "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-+|-+$/g, "");

    if (!normalizedName || !normalizedSlug) {
      return NextResponse.json(
        { error: "Newsletter name and URL are required" },
        { status: 400 }
      );
    }

    // Check if user already has a publication
    const userPublication = await prisma.publication.findFirst({
      where: { userId: session.user.id },
      select: { id: true },
    });

    // Check if slug is already taken
    const existingPublication = await prisma.publication.findUnique({
      where: { slug: normalizedSlug },
      select: { id: true, userId: true },
    });

    // Allow reusing the same slug when the user is updating their own publication.
    if (existingPublication && existingPublication.userId !== session.user.id) {
      return NextResponse.json(
        { error: "This URL is already taken. Please choose a different one." },
        { status: 400 }
      );
    }

    // Use transaction to update user and create/update publication
    await prisma.$transaction(async (tx) => {
      // Update user with onboarding data
      await tx.user.update({
        where: { id: session.user!.id },
        data: {
          onboardingCompleted: true,
          hasExistingNewsletter: hasExistingNewsletter ?? null,
          previousPlatform: previousPlatform || null,
          emailListSize: emailListSize || null,
          howHeardAboutUs: howHeardAboutUs || null,
        },
      });

      // Create or update publication
      if (userPublication) {
        await tx.publication.update({
          where: { id: userPublication.id },
          data: {
            name: normalizedName,
            slug: normalizedSlug,
            contentTags: contentTags || [],
            publishFrequency: publishFrequency || null,
          },
        });
      } else {
        await tx.publication.create({
          data: {
            user: { connect: { id: session.user!.id } },
            name: normalizedName,
            slug: normalizedSlug,
            contentTags: contentTags || [],
            publishFrequency: publishFrequency || null,
          },
        });
      }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Onboarding error:", error);
    return NextResponse.json(
      { error: "Failed to complete onboarding" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const session = await getSession();
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        onboardingCompleted: true,
        hasExistingNewsletter: true,
        previousPlatform: true,
        emailListSize: true,
        howHeardAboutUs: true,
      },
    });

    return NextResponse.json({ user });
  } catch (error) {
    console.error("Get onboarding status error:", error);
    return NextResponse.json(
      { error: "Failed to get onboarding status" },
      { status: 500 }
    );
  }
}
