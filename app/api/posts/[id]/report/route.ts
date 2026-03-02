import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// POST - Report a post or comment
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: postId } = await params;
    const body = await request.json();
    const { 
      reporterEmail, 
      reporterName, 
      reason, 
      description, 
      commentId 
    } = body;

    if (!reporterEmail) {
      return NextResponse.json(
        { error: "Email is required to submit a report" },
        { status: 400 }
      );
    }

    if (!reason) {
      return NextResponse.json(
        { error: "Reason is required" },
        { status: 400 }
      );
    }

    // Valid reasons
    const validReasons = [
      "SPAM",
      "HARASSMENT",
      "HATE_SPEECH",
      "MISINFORMATION",
      "VIOLENCE",
      "COPYRIGHT",
      "OTHER",
    ];

    if (!validReasons.includes(reason)) {
      return NextResponse.json(
        { error: "Invalid report reason" },
        { status: 400 }
      );
    }

    // Check if post exists
    const post = await prisma.post.findUnique({
      where: { id: postId },
    });

    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    // If commentId provided, verify it exists
    if (commentId) {
      const comment = await prisma.postComment.findUnique({
        where: { id: commentId },
      });
      if (!comment) {
        return NextResponse.json(
          { error: "Comment not found" },
          { status: 404 }
        );
      }
    }

    // Check for duplicate report
    const existingReport = await prisma.contentReport.findFirst({
      where: {
        reporterEmail,
        postId: commentId ? null : postId,
        commentId: commentId || null,
        status: "PENDING",
      },
    });

    if (existingReport) {
      return NextResponse.json(
        { error: "You have already reported this content" },
        { status: 400 }
      );
    }

    // Create report
    const report = await prisma.contentReport.create({
      data: {
        reporterEmail,
        reporterName: reporterName || null,
        postId: commentId ? null : postId,
        commentId: commentId || null,
        reason,
        description: description || null,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Report submitted successfully",
      reportId: report.id,
    });
  } catch (error) {
    console.error("Error creating report:", error);
    return NextResponse.json(
      { error: "Failed to submit report" },
      { status: 500 }
    );
  }
}
