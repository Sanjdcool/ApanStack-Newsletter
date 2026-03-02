import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/session-cache";
import PublicProfileClient from "@/components/public-profile-client";

interface Props {
  params: Promise<{ handle: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params;
  
  const publication = await prisma.publication.findFirst({
    where: { slug: handle },
    select: {
      name: true,
      description: true,
      logo: true,
    },
  });

  if (!publication) {
    return {
      title: "Profile Not Found",
    };
  }

  return {
    title: `${publication.name} | Profile`,
    description: publication.description || `${publication.name}'s newsletter`,
    openGraph: {
      title: publication.name,
      description: publication.description || `${publication.name}'s newsletter`,
      images: publication.logo ? [publication.logo] : [],
    },
  };
}

export default async function PublicProfilePage({ params }: Props) {
  const { handle } = await params;
  const session = await getSession();

  // Get publication by handle/slug
  const publication = await prisma.publication.findFirst({
    where: { slug: handle },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      logo: true,
      coverImage: true,
      userId: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
        },
      },
      _count: {
        select: {
          subscribers: true,
          posts: true,
        },
      },
    },
  });

  if (!publication) {
    notFound();
  }

  // Get follower count
  const followerCount = await prisma.userFollow.count({
    where: { publicationId: publication.id },
  });

  // Get total views
  const postStats = await prisma.post.aggregate({
    where: { publicationId: publication.id },
    _sum: { viewCount: true },
  });

  // Get recent posts
  const recentPosts = await prisma.post.findMany({
    where: {
      publicationId: publication.id,
      status: "PUBLISHED",
    },
    orderBy: { publishedAt: "desc" },
    take: 10,
    select: {
      id: true,
      title: true,
      slug: true,
      excerpt: true,
      viewCount: true,
      likeCount: true,
      commentCount: true,
      restackCount: true,
      publishedAt: true,
      ogImage: true,
    },
  });

  // Get active contextual card types for this creator
  const activeCards = await prisma.contextualCard.findMany({
    where: { userId: publication.userId, isActive: true },
    select: { type: true },
    orderBy: { sortOrder: "asc" },
    take: 4,
  });
  const activeCardTypes = [...new Set(activeCards.map((c) => c.type as string))];

  // Check if current user is following this publication
  let isFollowing = false;
  let isOwnProfile = false;

  if (session?.user) {
    isOwnProfile = publication.userId === session.user.id;

    if (!isOwnProfile) {
      const followRecord = await prisma.userFollow.findFirst({
        where: {
          publicationId: publication.id,
          OR: [
            { followerUserId: session.user.id },
            { followerEmail: session.user.email },
          ],
        },
      });
      isFollowing = !!followRecord;
    }
  }

  // Get who this publication is following (count)
  const followingCount = await prisma.userFollow.count({
    where: {
      OR: [
        { followerEmail: publication.user.email },
        { followerUserId: publication.userId },
      ],
    },
  });

  return (
    <PublicProfileClient
      publication={{
        id: publication.id,
        name: publication.name,
        handle: publication.slug,
        description: publication.description || "",
        logoUrl: publication.logo,
        coverImageUrl: publication.coverImage,
        subscriberCount: publication._count.subscribers,
        followerCount,
        followingCount,
        postCount: publication._count.posts,
        totalViews: postStats._sum?.viewCount || 0,
      }}
      author={{
        id: publication.userId,
        name: publication.user.name || publication.name,
        email: publication.user.email,
        image: publication.user.image,
      }}
      recentPosts={recentPosts.map((post) => ({
        id: post.id,
        title: post.title,
        slug: post.slug,
        excerpt: post.excerpt || "",
        views: post.viewCount,
        likeCount: post.likeCount,
        commentCount: post.commentCount,
        restackCount: post.restackCount,
        publishedAt: post.publishedAt?.toISOString() || "",
        ogImage: post.ogImage,
      }))}
      isFollowing={isFollowing}
      isOwnProfile={isOwnProfile}
      isLoggedIn={!!session?.user}
      activeCardTypes={activeCardTypes}
    />
  );
}
