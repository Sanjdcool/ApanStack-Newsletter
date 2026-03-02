import { getSession } from "@/lib/session-cache";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import DashboardHome from "@/components/dashboard-home";
import DashboardHeader from "@/components/dashboard-header";
import DashboardSidebar from "@/components/dashboard-sidebar";
import NpsSurveyModal from "@/components/nps-survey-modal";

export default async function DashboardPage() {
  // Session already verified by middleware
  const session = await getSession();
  if (!session) return null;
  const userId = session.user?.id;
  if (!userId) return null;

  // Check if user has completed onboarding
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { onboardingCompleted: true, createdAt: true },
  });

  // Redirect to onboarding if not completed
  if (!user?.onboardingCompleted) {
    redirect("/onboarding");
  }

  // Fetch user's publication
  const publication = await prisma.publication.findFirst({
    where: { userId },
  });

  if (!publication) {
    // If somehow onboarding was completed but no publication exists,
    // redirect to onboarding again
    redirect("/onboarding");
  }

  // Fetch stats and content
  const [subscribersCount, postsCount, publishedPostsCount, draftPostsCount, activeSubscribersCount, sentOrQueuedCampaignsCount, latestPublishedPost, recentDrafts] =
    await Promise.all([
      prisma.subscriber.count({
        where: { publicationId: publication.id },
      }),
      prisma.post.count({
        where: { publicationId: publication.id },
      }),
      prisma.post.count({
        where: {
          publicationId: publication.id,
          status: "PUBLISHED",
        },
      }),
      prisma.post.count({
        where: {
          publicationId: publication.id,
          status: "DRAFT",
        },
      }),
      prisma.subscriber.count({
        where: {
          publicationId: publication.id,
          status: "ACTIVE",
        },
      }),
      prisma.emailCampaign.count({
        where: {
          publicationId: publication.id,
          status: { in: ["QUEUED", "SENDING", "SENT"] },
        },
      }),
      prisma.post.findFirst({
        where: {
          publicationId: publication.id,
          status: "PUBLISHED",
        },
        orderBy: { publishedAt: "desc" },
        select: {
          id: true,
          title: true,
          slug: true,
          status: true,
          createdAt: true,
          updatedAt: true,
          publishedAt: true,
        },
      }),
      prisma.post.findMany({
        where: {
          publicationId: publication.id,
          status: "DRAFT",
        },
        orderBy: { updatedAt: "desc" },
        take: 5,
        select: {
          id: true,
          title: true,
          slug: true,
          status: true,
          createdAt: true,
          updatedAt: true,
          publishedAt: true,
        },
      }),
    ]);

  return (
    <div className="flex min-h-screen flex-col">
      {/* Navigation */}
      <DashboardHeader userEmail={session?.user?.email} />

      <div className="flex flex-1">
        {/* Sidebar */}
        <DashboardSidebar />

        {/* Main Content */}
        <main className="flex-1 p-4 md:p-8 bg-background">
          <NpsSurveyModal userId={userId} createdAtIso={user.createdAt.toISOString()} />
          <h1 className="text-2xl md:text-3xl font-bold mb-6">Home</h1>
          <DashboardHome
            userName={session.user?.name || null}
            stats={{
              subscribers: subscribersCount,
              activeSubscribers: activeSubscribersCount,
              posts: postsCount,
              publishedPosts: publishedPostsCount,
              draftPosts: draftPostsCount,
            }}
            latestPost={latestPublishedPost}
            recentDrafts={recentDrafts}
            publicationName={publication.name}
            onboardingChecklist={{
              publicationSetupComplete: true,
              hasFirstPost: postsCount > 0,
              hasFirstSubscriber: activeSubscribersCount > 0,
              hasFirstCampaign: sentOrQueuedCampaignsCount > 0,
              hasProfileDetails: !!publication.description,
            }}
          />
        </main>
      </div>
    </div>
  );
}

