import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getSession } from "@/lib/session-cache";
import prisma from "@/lib/prisma";

interface Params {
  params: Promise<{ postId: string }>;
}

// GET /api/bookmarks/[postId] — check if the current user has bookmarked a post
export async function GET(_request: NextRequest, { params }: Params) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ bookmarked: false });
    }

    const { postId } = await params;

    const bookmark = await prisma.bookmark.findUnique({
      where: {
        userId_postId: { userId: session.user.id, postId },
      },
      select: { id: true },
    });

    return NextResponse.json({ bookmarked: !!bookmark });
  } catch (error) {
    console.error("Error checking bookmark:", error);
    return NextResponse.json({ bookmarked: false });
  }
}

// DELETE /api/bookmarks/[postId] — remove a bookmark
export async function DELETE(_request: NextRequest, { params }: Params) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { postId } = await params;

    await prisma.bookmark.deleteMany({
      where: { userId: session.user.id, postId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting bookmark:", error);
    return NextResponse.json(
      { error: "Failed to delete bookmark" },
      { status: 500 }
    );
  }
}
