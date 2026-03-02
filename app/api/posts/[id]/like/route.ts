import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/session-cache";
import { notifyNewLike } from "@/lib/notifications";

// POST - Like a post
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: postId } = await params;
    const body = await request.json();
    const { email } = body;
    
    // Get session for logged-in users
    const session = await getSession();
    const userId = session?.user?.id;
    
    if (!userId && !email) {
      return NextResponse.json(
        { error: "Must be logged in or provide email to like" },
        { status: 400 }
      );
    }

    // Check if post exists
    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: {
        id: true,
        title: true,
        publication: {
          select: { userId: true },
        },
      },
    });

    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    // Check if already liked
    const existingLike = await prisma.postLike.findFirst({
      where: {
        postId,
        OR: [
          { userId: userId || undefined },
          { email: email || undefined },
        ],
      },
    });

    if (existingLike) {
      // Unlike - remove the like
      await prisma.postLike.delete({
        where: { id: existingLike.id },
      });
      
      // Decrement like count
      await prisma.post.update({
        where: { id: postId },
        data: { likeCount: { decrement: 1 } },
      });

      return NextResponse.json({ liked: false, message: "Post unliked" });
    }

    // Create new like
    await prisma.postLike.create({
      data: {
        postId,
        userId: userId || null,
        email: !userId ? email : null,
      },
    });

    // Increment like count
    await prisma.post.update({
      where: { id: postId },
      data: { likeCount: { increment: 1 } },
    });

    // Notify post author (fire-and-forget; skips self-likes)
    if (userId && post.publication?.userId) {
      notifyNewLike(post.publication.userId, userId, postId, post.title).catch(() => {});
    }

    return NextResponse.json({ liked: true, message: "Post liked" });
  } catch (error) {
    console.error("Error liking post:", error);
    return NextResponse.json(
      { error: "Failed to like post" },
      { status: 500 }
    );
  }
}

// GET - Check if user liked a post
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: postId } = await params;
    const { searchParams } = new URL(request.url);
    const email = searchParams.get("email");
    
    const session = await getSession();
    const userId = session?.user?.id;

    if (!userId && !email) {
      return NextResponse.json({ liked: false });
    }

    const existingLike = await prisma.postLike.findFirst({
      where: {
        postId,
        OR: [
          { userId: userId || undefined },
          { email: email || undefined },
        ],
      },
    });

    return NextResponse.json({ liked: !!existingLike });
  } catch (error) {
    console.error("Error checking like status:", error);
    return NextResponse.json({ liked: false });
  }
}
