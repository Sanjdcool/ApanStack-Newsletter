import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/session-cache";

// POST - Restack a post
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: postId } = await params;
    const body = await request.json();
    const { email, name, comment } = body;

    // Get session for logged-in users
    const session = await getSession();
    const userId = session?.user?.id;

    if (!userId && !email) {
      return NextResponse.json(
        { error: "Must be logged in or provide email to restack" },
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

    // Check if already restacked
    const existingRestack = await prisma.postRestack.findFirst({
      where: {
        postId,
        OR: [
          { userId: userId || undefined },
          { email: email || undefined },
        ],
      },
    });

    if (existingRestack) {
      // Un-restack - remove
      await prisma.postRestack.delete({
        where: { id: existingRestack.id },
      });

      // Decrement restack count
      await prisma.post.update({
        where: { id: postId },
        data: { restackCount: { decrement: 1 } },
      });

      return NextResponse.json({ restacked: false, message: "Restack removed" });
    }

    // Create new restack
    await prisma.postRestack.create({
      data: {
        postId,
        userId: userId || null,
        email: !userId ? email : null,
        name: session?.user?.name || name || null,
        comment: comment || null,
      },
    });

    // Increment restack count
    await prisma.post.update({
      where: { id: postId },
      data: { restackCount: { increment: 1 } },
    });

    return NextResponse.json({ restacked: true, message: "Post restacked" });
  } catch (error) {
    console.error("Error restacking post:", error);
    return NextResponse.json(
      { error: "Failed to restack post" },
      { status: 500 }
    );
  }
}

// GET - Check if user restacked a post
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
      return NextResponse.json({ restacked: false });
    }

    const existingRestack = await prisma.postRestack.findFirst({
      where: {
        postId,
        OR: [
          { userId: userId || undefined },
          { email: email || undefined },
        ],
      },
    });

    return NextResponse.json({ restacked: !!existingRestack });
  } catch (error) {
    console.error("Error checking restack status:", error);
    return NextResponse.json({ restacked: false });
  }
}
