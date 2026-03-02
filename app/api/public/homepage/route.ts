import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    // Get the publication
    const publication = await prisma.publication.findFirst({
      include: {
        _count: {
          select: {
            subscribers: { where: { status: "ACTIVE" } },
            posts: { where: { status: "PUBLISHED" } }
          }
        }
      }
    });

    if (!publication) {
      return NextResponse.json(
        { error: "No newsletter available" },
        { status: 404 }
      );
    }

    // Optimize: Fetch all posts in parallel
    const [heroPost, popularPosts, recentPosts] = await Promise.all([
      // Get the most recent post for hero section
      prisma.post.findFirst({
        where: { publicationId: publication.id, status: "PUBLISHED" },
        orderBy: { publishedAt: "desc" },
        select: {
          id: true,
          title: true,
          slug: true,
          excerpt: true,
          publishedAt: true,
          contentHtml: true
        }
      }),
      // Get most popular posts
      prisma.post.findMany({
        where: { publicationId: publication.id, status: "PUBLISHED" },
        orderBy: { publishedAt: "desc" },
        take: 4,
        skip: 1,
        select: {
          id: true,
          title: true,
          slug: true,
          excerpt: true,
          publishedAt: true,
          contentHtml: true
        }
      }),
      // Get recent posts
      prisma.post.findMany({
        where: { publicationId: publication.id, status: "PUBLISHED" },
        orderBy: { publishedAt: "desc" },
        take: 6,
        select: {
          id: true,
          title: true,
          slug: true,
          excerpt: true,
          publishedAt: true,
          contentHtml: true
        }
      })
    ]);

    return NextResponse.json(
      {
        publication,
        heroPost,
        popularPosts,
        recentPosts
      },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
          'CDN-Cache-Control': 'public, s-maxage=300',
          'Vercel-CDN-Cache-Control': 'public, s-maxage=300',
        }
      }
    );
  } catch (error) {
    console.error("Error fetching homepage data:", error);
    return NextResponse.json(
      { error: "Failed to fetch homepage data" },
      { status: 500 }
    );
  }
}

