import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { searchRateLimit, getClientIp } from "@/lib/rate-limit";

export async function GET(request: NextRequest) {
  try {
    // Rate limiting
    const clientIp = getClientIp(request);
    const rateLimitResult = searchRateLimit(clientIp);
    
    if (!rateLimitResult.success) {
      return NextResponse.json(
        { 
          error: "Too many search requests. Please slow down.",
          posts: []
        },
        { 
          status: 429,
          headers: {
            "X-RateLimit-Limit": rateLimitResult.limit.toString(),
            "X-RateLimit-Remaining": rateLimitResult.remaining.toString(),
            "X-RateLimit-Reset": new Date(rateLimitResult.reset).toISOString()
          }
        }
      );
    }
    
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q");

    if (!query || query.trim().length < 2) {
      return NextResponse.json({ posts: [] });
    }

    // Get the publication
    const publication = await prisma.publication.findFirst();

    if (!publication) {
      return NextResponse.json({ posts: [] });
    }

    // Search posts by title or excerpt
    const posts = await prisma.post.findMany({
      where: {
        publicationId: publication.id,
        status: "PUBLISHED",
        OR: [
          {
            title: {
              contains: query,
              mode: "insensitive"
            }
          },
          {
            excerpt: {
              contains: query,
              mode: "insensitive"
            }
          }
        ]
      },
      orderBy: { publishedAt: "desc" },
      take: 10,
      select: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
        publishedAt: true,
        contentHtml: true
      }
    });

    return NextResponse.json(
      { posts },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60',
          "X-RateLimit-Limit": rateLimitResult.limit.toString(),
          "X-RateLimit-Remaining": rateLimitResult.remaining.toString(),
          "X-RateLimit-Reset": new Date(rateLimitResult.reset).toISOString()
        }
      }
    );
  } catch (error) {
    console.error("Search error:", error);
    return NextResponse.json(
      { error: "Search failed" },
      { status: 500 }
    );
  }
}

