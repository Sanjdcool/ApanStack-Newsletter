import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session-cache";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

// GET - Get current user's job seeker profile
export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        isJobSeeker: true,
        isHiring: true,
        jobSeekerProfile: true,
      },
    });

    return NextResponse.json({
      isJobSeeker: user?.isJobSeeker || false,
      isHiring: user?.isHiring || false,
      profile: user?.jobSeekerProfile || null,
    });
  } catch (error) {
    console.error("Error fetching job seeker profile:", error);
    return NextResponse.json(
      { error: "Failed to fetch profile" },
      { status: 500 }
    );
  }
}

// POST - Create or update job seeker profile
export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const {
      headline,
      bio,
      resumeUrl,
      portfolioUrl,
      linkedinUrl,
      githubUrl,
      websiteUrl,
      jobTypes,
      workModes,
      salaryMin,
      salaryMax,
      salaryCurrency,
      availableFrom,
      skills,
      experienceYears,
      currentRole,
      currentCompany,
      location,
      willingToRelocate,
      industries,
      isPublic,
      showSalary,
    } = body;

    const profile = await prisma.jobSeekerProfile.upsert({
      where: { userId: session.user.id },
      create: {
        userId: session.user.id,
        headline,
        bio,
        resumeUrl,
        portfolioUrl,
        linkedinUrl,
        githubUrl,
        websiteUrl,
        jobTypes: jobTypes || [],
        workModes: workModes || [],
        salaryMin,
        salaryMax,
        salaryCurrency,
        availableFrom: availableFrom ? new Date(availableFrom) : null,
        skills: skills || [],
        experienceYears,
        currentRole,
        currentCompany,
        location,
        willingToRelocate: willingToRelocate || false,
        industries: industries || [],
        isPublic: isPublic ?? true,
        showSalary: showSalary ?? false,
      },
      update: {
        headline,
        bio,
        resumeUrl,
        portfolioUrl,
        linkedinUrl,
        githubUrl,
        websiteUrl,
        jobTypes: jobTypes || [],
        workModes: workModes || [],
        salaryMin,
        salaryMax,
        salaryCurrency,
        availableFrom: availableFrom ? new Date(availableFrom) : null,
        skills: skills || [],
        experienceYears,
        currentRole,
        currentCompany,
        location,
        willingToRelocate: willingToRelocate || false,
        industries: industries || [],
        isPublic: isPublic ?? true,
        showSalary: showSalary ?? false,
      },
    });

    return NextResponse.json({ profile });
  } catch (error) {
    console.error("Error saving job seeker profile:", error);
    return NextResponse.json(
      { error: "Failed to save profile" },
      { status: 500 }
    );
  }
}
