import { getSession } from "@/lib/session-cache";
import prisma from "@/lib/prisma";
import PostsClient from "@/components/posts-client";
import DashboardHeader from "@/components/dashboard-header";
import DashboardSidebar from "@/components/dashboard-sidebar";

export default async function PostsPage() {
  const session = await getSession();

  if (!session) return null;

  // Fetch user's publication and posts
  const publication = await prisma.publication.findFirst({
    where: { userId: session.user!.id },
    select: {
      id: true,
      name: true,
      posts: {
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          title: true,
          excerpt: true,
          slug: true,
          status: true,
          publishedAt: true,
          createdAt: true,
          updatedAt: true,
        },
      },
    },
  });

  const posts = publication?.posts || [];

  return (
    <div className="flex min-h-screen flex-col">
      <DashboardHeader userEmail={session?.user?.email} />
      <div className="flex flex-1">
        <DashboardSidebar />
        <main className="flex-1 p-4 md:p-8 bg-background">
          <PostsClient
            posts={posts}
            publicationName={publication?.name || "My Publication"}
          />
        </main>
      </div>
    </div>
  );
}
