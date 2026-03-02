import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const skip = (page - 1) * limit;

    // Get the publication
    const publication = await prisma.publication.findFirst({
      select: {
        id: true,
        name: true,
        description: true
      }
    });

    if (!publication) {
      return NextResponse.json(
        { error: "No newsletter available" },
        { status: 404 }
      );
    }

    // Get total count and posts in parallel
    const [totalCount, posts] = await Promise.all([
      prisma.post.count({
        where: { publicationId: publication.id, status: "PUBLISHED" }
      }),
      prisma.post.findMany({
        where: { publicationId: publication.id, status: "PUBLISHED" },
        orderBy: { publishedAt: "desc" },
        skip,
        take: limit,
        select: {
          id: true,
          title: true,
          slug: true,
          excerpt: true,
          publishedAt: true,
          viewCount: true,
          likeCount: true,
          commentCount: true
        }
      })
    ]);

    const totalPages = Math.ceil(totalCount / limit);

    return NextResponse.json(
      {
        publication,
        posts,
        pagination: {
          page,
          limit,
          totalCount,
          totalPages,
          hasMore: page < totalPages
        }
      },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
          'CDN-Cache-Control': 'public, s-maxage=300',
        }
      }
    );
  } catch (error) {
    console.error("Error fetching posts:", error);
    return NextResponse.json(
      { error: "Failed to fetch posts" },
      { status: 500 }
    );
  }
}

