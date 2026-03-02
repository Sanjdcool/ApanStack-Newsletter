import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session-cache";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET - Get a single job listing
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;

    const job = await prisma.jobListing.findUnique({
      where: { id },
      include: {
        publication: {
          select: {
            id: true,
            name: true,
            slug: true,
            logo: true,
            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
        _count: {
          select: { applications: true },
        },
      },
    });

    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    // Increment view count
    await prisma.jobListing.update({
      where: { id },
      data: { viewCount: { increment: 1 } },
    });

    return NextResponse.json({ job });
  } catch (error) {
    console.error("Error fetching job:", error);
    return NextResponse.json(
      { error: "Failed to fetch job" },
      { status: 500 }
    );
  }
}

// PUT - Update a job listing
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();

    // Check ownership
    const existingJob = await prisma.jobListing.findUnique({
      where: { id },
      include: {
        publication: {
          select: { userId: true },
        },
      },
    });

    if (!existingJob) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    if (existingJob.publication.userId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const {
      title,
      description,
      shortDescription,
      companyName,
      companyLogo,
      companyWebsite,
      jobType,
      workMode,
      experienceLevel,
      location,
      salaryMin,
      salaryMax,
      salaryCurrency,
      showSalary,
      skills,
      industry,
      applicationUrl,
      applicationEmail,
      acceptInPlatform,
      status,
      isFeatured,
      expiresAt,
    } = body;

    // Set publishedAt if publishing for the first time
    let publishedAt = existingJob.publishedAt;
    if (status === "PUBLISHED" && !existingJob.publishedAt) {
      publishedAt = new Date();
    }

    const job = await prisma.jobListing.update({
      where: { id },
      data: {
        title,
        description,
        shortDescription,
        companyName,
        companyLogo,
        companyWebsite,
        jobType,
        workMode,
        experienceLevel,
        location,
        salaryMin,
        salaryMax,
        salaryCurrency,
        showSalary,
        skills,
        industry,
        applicationUrl,
        applicationEmail,
        acceptInPlatform,
        status,
        isFeatured,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
        publishedAt,
      },
    });

    return NextResponse.json({ job });
  } catch (error) {
    console.error("Error updating job:", error);
    return NextResponse.json(
      { error: "Failed to update job" },
      { status: 500 }
    );
  }
}

// DELETE - Delete a job listing
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    // Check ownership
    const existingJob = await prisma.jobListing.findUnique({
      where: { id },
      include: {
        publication: {
          select: { userId: true },
        },
      },
    });

    if (!existingJob) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    if (existingJob.publication.userId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await prisma.jobListing.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting job:", error);
    return NextResponse.json(
      { error: "Failed to delete job" },
      { status: 500 }
    );
  }
}
