import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session-cache";
import prisma from "@/lib/prisma";

// GET - Get submissions for a challenge
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");

    const where: Record<string, unknown> = { challengeId: id };
    if (status) {
      where.status = status;
    }

    const submissions = await prisma.challengeSubmission.findMany({
      where,
      include: {
        submitter: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
        post: {
          select: {
            id: true,
            title: true,
            slug: true,
            excerpt: true,
            viewCount: true,
            likeCount: true,
            publication: {
              select: {
                slug: true,
                name: true,
              },
            },
          },
        },
      },
      orderBy: [
        { isWinner: "desc" },
        { rating: "desc" },
        { submittedAt: "desc" },
      ],
    });

    return NextResponse.json({ submissions });
  } catch (error) {
    console.error("Error fetching submissions:", error);
    return NextResponse.json(
      { error: "Failed to fetch submissions" },
      { status: 500 }
    );
  }
}

// POST - Submit to a challenge
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const { postId, title, content, externalUrl, summary } = body;

    // Verify challenge exists and is open
    const challenge = await prisma.challenge.findUnique({
      where: { id },
      select: {
        id: true,
        status: true,
        maxSubmissions: true,
        submissionCount: true,
        deadline: true,
      },
    });

    if (!challenge) {
      return NextResponse.json(
        { error: "Challenge not found" },
        { status: 404 }
      );
    }

    if (challenge.status !== "OPEN" && challenge.status !== "IN_PROGRESS") {
      return NextResponse.json(
        { error: "Challenge is not accepting submissions" },
        { status: 400 }
      );
    }

    if (challenge.deadline && new Date(challenge.deadline) < new Date()) {
      return NextResponse.json(
        { error: "Challenge deadline has passed" },
        { status: 400 }
      );
    }

    if (challenge.maxSubmissions && challenge.submissionCount >= challenge.maxSubmissions) {
      return NextResponse.json(
        { error: "Challenge has reached maximum submissions" },
        { status: 400 }
      );
    }

    // Check if user already submitted
    const existingSubmission = await prisma.challengeSubmission.findUnique({
      where: {
        challengeId_submitterId: {
          challengeId: id,
          submitterId: session.user.id,
        },
      },
    });

    if (existingSubmission) {
      return NextResponse.json(
        { error: "You have already submitted to this challenge" },
        { status: 400 }
      );
    }

    // Validate: must have either postId or content
    if (!postId && !content && !externalUrl) {
      return NextResponse.json(
        { error: "Must provide a post, content, or external URL" },
        { status: 400 }
      );
    }

    // If postId provided, verify ownership
    if (postId) {
      const post = await prisma.post.findUnique({
        where: { id: postId },
        include: { publication: true },
      });

      if (!post || post.publication.userId !== session.user.id) {
        return NextResponse.json(
          { error: "Post not found or you don't own it" },
          { status: 400 }
        );
      }
    }

    const submission = await prisma.challengeSubmission.create({
      data: {
        challengeId: id,
        submitterId: session.user.id,
        postId,
        title,
        content,
        externalUrl,
        summary,
        status: "PENDING",
      },
      include: {
        submitter: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
        post: {
          select: {
            id: true,
            title: true,
            slug: true,
          },
        },
      },
    });

    // Update challenge submission count
    await prisma.challenge.update({
      where: { id },
      data: { submissionCount: { increment: 1 } },
    });

    return NextResponse.json({ submission }, { status: 201 });
  } catch (error) {
    console.error("Error creating submission:", error);
    return NextResponse.json(
      { error: "Failed to submit to challenge" },
      { status: 500 }
    );
  }
}
