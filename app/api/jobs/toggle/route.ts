import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session-cache";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

// POST - Toggle job seeker or hiring mode
export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { mode, enabled } = body;

    if (!mode || !["jobSeeker", "hiring"].includes(mode)) {
      return NextResponse.json(
        { error: "Invalid mode. Must be 'jobSeeker' or 'hiring'" },
        { status: 400 }
      );
    }

    const updateData: any = {};
    
    if (mode === "jobSeeker") {
      updateData.isJobSeeker = enabled;
    } else if (mode === "hiring") {
      updateData.isHiring = enabled;
    }

    const user = await prisma.user.update({
      where: { id: session.user.id },
      data: updateData,
      select: {
        isJobSeeker: true,
        isHiring: true,
      },
    });

    return NextResponse.json({
      isJobSeeker: user.isJobSeeker,
      isHiring: user.isHiring,
      message: `${mode === "jobSeeker" ? "Job seeker" : "Hiring"} mode ${enabled ? "enabled" : "disabled"}`,
    });
  } catch (error) {
    console.error("Error toggling mode:", error);
    return NextResponse.json(
      { error: "Failed to update mode" },
      { status: 500 }
    );
  }
}
