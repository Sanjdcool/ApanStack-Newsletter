import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session-cache";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

// GET - List jobs (public or for a specific publication)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const publicationId = searchParams.get("publicationId");
    const industry = searchParams.get("industry");
    const jobType = searchParams.get("jobType");
    const workMode = searchParams.get("workMode");
    const search = searchParams.get("search");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const skip = (page - 1) * limit;

    // Build filter
    const where: any = {
      status: "PUBLISHED",
      OR: [
        { expiresAt: null },
        { expiresAt: { gte: new Date() } },
      ],
    };

    if (publicationId) {
      where.publicationId = publicationId;
    }

    if (industry) {
      where.industry = industry;
    }

    if (jobType) {
      where.jobType = jobType;
    }

    if (workMode) {
      where.workMode = workMode;
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { companyName: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }

    const [jobs, total] = await Promise.all([
      prisma.jobListing.findMany({
        where,
        include: {
          publication: {
            select: {
              id: true,
              name: true,
              slug: true,
              logo: true,
            },
          },
        },
        orderBy: [
          { isFeatured: "desc" },
          { publishedAt: "desc" },
        ],
        skip,
        take: limit,
      }),
      prisma.jobListing.count({ where }),
    ]);

    return NextResponse.json({
      jobs,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching jobs:", error);
    return NextResponse.json(
      { error: "Failed to fetch jobs" },
      { status: 500 }
    );
  }
}

// POST - Create a new job listing
export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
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

    // Get user's publication
    const publication = await prisma.publication.findFirst({
      where: { userId: session.user.id },
    });

    if (!publication) {
      return NextResponse.json(
        { error: "You need a publication to post jobs" },
        { status: 400 }
      );
    }

    // Check if user is in hiring mode
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { isHiring: true },
    });

    if (!user?.isHiring) {
      return NextResponse.json(
        { error: "Enable hiring mode in settings to post jobs" },
        { status: 400 }
      );
    }

    // Generate slug from title
    const baseSlug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    
    // Check for existing slug and make unique
    let slug = baseSlug;
    let counter = 1;
    while (await prisma.jobListing.findFirst({ 
      where: { publicationId: publication.id, slug } 
    })) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }

    const job = await prisma.jobListing.create({
      data: {
        publicationId: publication.id,
        title,
        slug,
        description,
        shortDescription,
        companyName: companyName || publication.name,
        companyLogo,
        companyWebsite,
        jobType: jobType || "FULL_TIME",
        workMode: workMode || "ONSITE",
        experienceLevel: experienceLevel || "MID",
        location,
        salaryMin,
        salaryMax,
        salaryCurrency: salaryCurrency || "USD",
        showSalary: showSalary ?? true,
        skills: skills || [],
        industry,
        applicationUrl,
        applicationEmail,
        acceptInPlatform: acceptInPlatform ?? true,
        status: status || "DRAFT",
        isFeatured: isFeatured || false,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
        publishedAt: status === "PUBLISHED" ? new Date() : null,
      },
    });

    return NextResponse.json({ job }, { status: 201 });
  } catch (error) {
    console.error("Error creating job:", error);
    return NextResponse.json(
      { error: "Failed to create job" },
      { status: 500 }
    );
  }
}
