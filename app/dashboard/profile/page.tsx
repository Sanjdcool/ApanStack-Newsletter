import { redirect } from "next/navigation";
import { getSession } from "@/lib/session-cache";
import prisma from "@/lib/prisma";
import ProfileClient from "@/components/profile-client";
import DashboardHeader from "@/components/dashboard-header";
import DashboardSidebar from "@/components/dashboard-sidebar";

export const metadata = {
  title: "Profile",
  description: "Manage your public profile",
};

export default async function ProfilePage() {
  const session = await getSession();

  if (!session?.user?.id) {
    redirect("/auth/signin");
  }

  const userEmail = session.user.email;

  // Get publication details
  const publication = await prisma.publication.findFirst({
    where: { userId: session.user.id },
    include: {
      user: {
        select: {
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
    redirect("/onboarding");
  }

  // Get post stats
  const postStats = await prisma.post.aggregate({
    where: { publicationId: publication.id },
    _sum: {
      viewCount: true,
    },
  });

  // Get recent activity (posts with engagement)
  const recentPosts = await prisma.post.findMany({
    where: { 
      publicationId: publication.id,
      status: "PUBLISHED",
    },
    orderBy: { publishedAt: "desc" },
    take: 5,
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
    },
  });

  // Get posts the user has liked (from any publication)
  const likedPosts = await prisma.postLike.findMany({
    where: {
      OR: [
        { userId: session.user.id },
        { email: userEmail },
      ],
    },
    orderBy: { createdAt: "desc" },
    take: 20,
    include: {
      post: {
        select: {
          id: true,
          title: true,
          slug: true,
          excerpt: true,
          viewCount: true,
          likeCount: true,
          publishedAt: true,
          publication: {
            select: {
              name: true,
              slug: true,
              logo: true,
            },
          },
        },
      },
    },
  });

  // Get posts the user has viewed/read (reading history)
  const readPosts = await prisma.postView.findMany({
    where: {
      OR: [
        { userId: session.user.id },
        { email: userEmail },
      ],
    },
    orderBy: { updatedAt: "desc" },
    take: 20,
    include: {
      post: {
        select: {
          id: true,
          title: true,
          slug: true,
          excerpt: true,
          viewCount: true,
          publishedAt: true,
          publication: {
            select: {
              name: true,
              slug: true,
              logo: true,
            },
          },
        },
      },
    },
  });

  return (
    <div className="flex min-h-screen flex-col">
      <DashboardHeader userEmail={session?.user?.email} />
      <div className="flex flex-1">
        <DashboardSidebar />
        <main className="flex-1 bg-background">
          <ProfileClient
      publication={{
        id: publication.id,
        name: publication.name,
        description: publication.description || "",
        logoUrl: publication.logo,
        coverImageUrl: publication.coverImage || null,
        handle: publication.slug,
        subscriberCount: publication._count.subscribers,
        postCount: publication._count.posts,
        totalViews: postStats._sum?.viewCount || 0,
      }}
      user={{
        name: session.user.name || "",
        email: session.user.email || "",
        image: session.user.image,
      }}
      recentPosts={recentPosts.map((post) => ({
        id: post.id,
        title: post.title,
        slug: post.slug,
        excerpt: post.excerpt || "",
        views: post.viewCount,
        publishedAt: post.publishedAt?.toISOString() || "",
        likeCount: post.likeCount,
        commentCount: post.commentCount,
        restackCount: post.restackCount,
      }))}
      likedPosts={likedPosts.map((like) => ({
        id: like.post.id,
        title: like.post.title,
        slug: like.post.slug,
        excerpt: like.post.excerpt || "",
        views: like.post.viewCount,
        likeCount: like.post.likeCount,
        publishedAt: like.post.publishedAt?.toISOString() || "",
        likedAt: like.createdAt.toISOString(),
        publication: {
          name: like.post.publication.name,
          slug: like.post.publication.slug,
          logo: like.post.publication.logo,
        },
      }))}
      readPosts={readPosts.map((view) => ({
        id: view.post.id,
        title: view.post.title,
        slug: view.post.slug,
        excerpt: view.post.excerpt || "",
        views: view.post.viewCount,
        publishedAt: view.post.publishedAt?.toISOString() || "",
        readAt: view.updatedAt.toISOString(),
        publication: {
          name: view.post.publication.name,
          slug: view.post.publication.slug,
          logo: view.post.publication.logo,
        },
      }))}
          />
        </main>
      </div>
    </div>
  );
}