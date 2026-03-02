import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getSession } from "@/lib/session-cache";
import prisma from "@/lib/prisma";

// GET /api/bookmarks — list all bookmarked posts for the logged-in user
export async function GET() {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const bookmarks = await prisma.bookmark.findMany({
      where: { userId: session.user.id },
      include: {
        post: {
          select: {
            id: true,
            title: true,
            slug: true,
            excerpt: true,
            ogImage: true,
            publishedAt: true,
            isPaidContent: true,
            publication: {
              select: { id: true, name: true, logo: true, slug: true },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // Keep backward-compatible response shape expected by library UI:
    // expose post.coverImage while sourcing from Post.ogImage in schema.
    const normalized = bookmarks.map((bookmark) => ({
      ...bookmark,
      post: {
        ...bookmark.post,
        coverImage: bookmark.post.ogImage,
      },
    }));

    return NextResponse.json({ bookmarks: normalized });
  } catch (error) {
    console.error("Error fetching bookmarks:", error);
    return NextResponse.json(
      { error: "Failed to fetch bookmarks" },
      { status: 500 }
    );
  }
}

// POST /api/bookmarks — toggle bookmark for a post
// Body: { postId }
// Returns { bookmarked: true/false }
export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { postId } = body;

    if (!postId) {
      return NextResponse.json({ error: "postId is required" }, { status: 400 });
    }

    // Verify post exists
    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: { id: true },
    });

    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    // Toggle: remove if exists, create if not
    const existing = await prisma.bookmark.findUnique({
      where: {
        userId_postId: { userId: session.user.id, postId },
      },
    });

    if (existing) {
      await prisma.bookmark.delete({ where: { id: existing.id } });
      return NextResponse.json({ bookmarked: false });
    }

    await prisma.bookmark.create({
      data: { userId: session.user.id, postId },
    });
    return NextResponse.json({ bookmarked: true }, { status: 201 });
  } catch (error) {
    console.error("Error toggling bookmark:", error);
    return NextResponse.json(
      { error: "Failed to toggle bookmark" },
      { status: 500 }
    );
  }
}
