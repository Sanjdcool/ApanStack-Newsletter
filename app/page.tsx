import prisma from "@/lib/prisma";
import HomePageClient from "@/components/home-page-client";

// Revalidate every 60 seconds — homepage data changes infrequently
export const revalidate = 60;

export default async function HomePage() {
  try {
    const publication = await prisma.publication.findFirst({
      select: {
        id: true,
        name: true,
        description: true,
        _count: {
          select: { subscribers: true, posts: true },
        },
      },
    });

    if (!publication) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#f8f9fa]">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Newsletter not set up yet</h1>
            <p className="text-gray-600">Check back soon!</p>
          </div>
        </div>
      );
    }

    const [heroPost, popularPosts, recentPosts] = await Promise.all([
      prisma.post.findFirst({
        where: { publicationId: publication.id, status: "PUBLISHED" },
        orderBy: { publishedAt: "desc" },
        select: { id: true, title: true, slug: true, excerpt: true, publishedAt: true, contentHtml: true },
      }),
      prisma.post.findMany({
        where: { publicationId: publication.id, status: "PUBLISHED" },
        orderBy: { viewCount: "desc" },
        skip: 1,
        take: 4,
        select: { id: true, title: true, slug: true, excerpt: true, publishedAt: true, contentHtml: true },
      }),
      prisma.post.findMany({
        where: { publicationId: publication.id, status: "PUBLISHED" },
        orderBy: { publishedAt: "desc" },
        take: 6,
        select: { id: true, title: true, slug: true, excerpt: true, publishedAt: true, contentHtml: true },
      }),
    ]);

    return (
      <HomePageClient
        publication={publication}
        heroPost={heroPost}
        popularPosts={popularPosts}
        recentPosts={recentPosts}
      />
    );
  } catch (error) {
    console.error("Failed to load homepage data:", error);
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8f9fa]">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Letterstack is warming up</h1>
          <p className="text-gray-600">Please check back in a moment.</p>
        </div>
      </div>
    );
  }
}
