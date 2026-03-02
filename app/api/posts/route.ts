import { NextResponse } from "next/server";
import { getSession } from "@/lib/session-cache";
import prisma from "@/lib/prisma";
import { generateSlug } from "@/lib/utils";

export async function GET(request: Request) {
  try {
    const session = await getSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const publicationId = searchParams.get("publicationId");

    if (!publicationId) {
      return NextResponse.json(
        { error: "Publication ID is required" },
        { status: 400 }
      );
    }

    // Verify user owns the publication
    const publication = await prisma.publication.findFirst({
      where: {
        id: publicationId,
        userId: session.user.id,
      },
    });

    if (!publication) {
      return NextResponse.json(
        { error: "Publication not found" },
        { status: 404 }
      );
    }

    const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10));
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") ?? "20", 10)));
    const skip = (page - 1) * limit;

    const [posts, total] = await Promise.all([
      prisma.post.findMany({
        where: { publicationId },
        orderBy: { createdAt: "desc" },
        take: limit,
        skip,
        select: {
          id: true,
          title: true,
          slug: true,
          excerpt: true,
          status: true,
          publishedAt: true,
          createdAt: true,
          updatedAt: true,
          tags: true,
          isPaidContent: true,
          viewCount: true,
          likeCount: true,
        },
      }),
      prisma.post.count({ where: { publicationId } }),
    ]);

    return NextResponse.json({ posts, total, page, limit });
  } catch (error) {
    console.error("Error fetching posts:", error);
    return NextResponse.json(
      { error: "Failed to fetch posts" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { title, excerpt, content, status } = body;

    if (!title) {
      return NextResponse.json(
        { error: "Title is required" },
        { status: 400 }
      );
    }

    // Get or create user's default publication
    let publication = await prisma.publication.findFirst({
      where: { userId: session.user.id! },
    });

    // If no publication exists, create a default one
    if (!publication) {
      publication = await prisma.publication.create({
        data: {
          userId: session.user.id!,
          name: `${session.user.name || "My"} Newsletter`,
          slug: `newsletter-${Date.now()}`,
          description: "My newsletter publication",
        },
      });
    }

    const slug = generateSlug(title);

    const post = await prisma.post.create({
      data: {
        publicationId: publication.id,
        title,
        slug,
        excerpt: excerpt || null,
        contentHtml: content || "",
        status: status === "published" ? "PUBLISHED" : "DRAFT",
        publishedAt: status === "published" ? new Date() : null,
      },
    });

    return NextResponse.json(post, { status: 201 });
  } catch (error) {
    console.error("Error creating post:", error);
    return NextResponse.json(
      { error: "Failed to create post" },
      { status: 500 }
    );
  }
}

