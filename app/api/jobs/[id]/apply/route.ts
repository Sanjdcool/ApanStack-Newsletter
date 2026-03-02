import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session-cache";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET - Get applications for a job (owner only)
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: jobId } = await params;

    // Check ownership
    const job = await prisma.jobListing.findUnique({
      where: { id: jobId },
      include: {
        publication: {
          select: { userId: true },
        },
      },
    });

    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    if (job.publication.userId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const applications = await prisma.jobApplication.findMany({
      where: { jobId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
            jobSeekerProfile: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ applications });
  } catch (error) {
    console.error("Error fetching applications:", error);
    return NextResponse.json(
      { error: "Failed to fetch applications" },
      { status: 500 }
    );
  }
}

// POST - Apply to a job
export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const { id: jobId } = await params;
    const session = await getSession();
    const body = await request.json();

    const {
      applicantName,
      applicantEmail,
      resumeUrl,
      coverLetter,
      portfolioUrl,
      linkedinUrl,
    } = body;

    // Check if job exists and accepts applications
    const job = await prisma.jobListing.findUnique({
      where: { id: jobId },
    });

    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    if (job.status !== "PUBLISHED") {
      return NextResponse.json(
        { error: "This job is no longer accepting applications" },
        { status: 400 }
      );
    }

    if (!job.acceptInPlatform) {
      return NextResponse.json(
        { error: "Please apply through the external application link" },
        { status: 400 }
      );
    }

    // Check for existing application
    const email = session?.user?.email || applicantEmail;
    const existingApplication = await prisma.jobApplication.findFirst({
      where: {
        jobId,
        applicantEmail: email,
      },
    });

    if (existingApplication) {
      return NextResponse.json(
        { error: "You have already applied to this job" },
        { status: 400 }
      );
    }

    // Get job seeker profile if logged in
    let profileData = {};
    if (session?.user?.id) {
      const profile = await prisma.jobSeekerProfile.findUnique({
        where: { userId: session.user.id },
      });
      if (profile) {
        profileData = {
          resumeUrl: resumeUrl || profile.resumeUrl,
          portfolioUrl: portfolioUrl || profile.portfolioUrl,
          linkedinUrl: linkedinUrl || profile.linkedinUrl,
        };
      }
    }

    const application = await prisma.jobApplication.create({
      data: {
        jobId,
        userId: session?.user?.id || null,
        applicantName: applicantName || session?.user?.name || "Anonymous",
        applicantEmail: email,
        coverLetter,
        ...profileData,
        resumeUrl,
        portfolioUrl,
        linkedinUrl,
      },
    });

    // Increment application count
    await prisma.jobListing.update({
      where: { id: jobId },
      data: { applicationCount: { increment: 1 } },
    });

    return NextResponse.json({ application }, { status: 201 });
  } catch (error) {
    console.error("Error creating application:", error);
    return NextResponse.json(
      { error: "Failed to submit application" },
      { status: 500 }
    );
  }
}
