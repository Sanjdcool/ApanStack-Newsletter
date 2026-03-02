import { redirect } from "next/navigation";
import { getSession } from "@/lib/session-cache";
import prisma from "@/lib/prisma";
import ConnectionsClient from "@/components/connections-client";
import DashboardHeader from "@/components/dashboard-header";
import DashboardSidebar from "@/components/dashboard-sidebar";

export const metadata = {
  title: "Connections",
  description: "View your subscribers, followers, and following",
};

export default async function ConnectionsPage() {
  const session = await getSession();

  if (!session?.user?.id) {
    redirect("/auth/signin");
  }

  const userEmail = session.user.email;

  // Get user's publication
  const publication = await prisma.publication.findFirst({
    where: { userId: session.user.id },
    select: {
      id: true,
      name: true,
      slug: true,
      logo: true,
    },
  });

  if (!publication) {
    redirect("/onboarding");
  }

  // Get subscribers to this publication
  const subscribers = await prisma.subscriber.findMany({
    where: {
      publicationId: publication.id,
      status: "ACTIVE",
    },
    orderBy: { subscribedAt: "desc" },
    take: 50,
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      subscribedAt: true,
    },
  });

  // Get followers of this publication (UserFollow where publicationId = this publication)
  const followers = await prisma.userFollow.findMany({
    where: {
      publicationId: publication.id,
    },
    orderBy: { createdAt: "desc" },
    take: 50,
    select: {
      id: true,
      followerEmail: true,
      followerUserId: true,
      createdAt: true,
    },
  });

  // Get who this user is following (publications and users)
  const following = await prisma.userFollow.findMany({
    where: {
      OR: [
        { followerEmail: userEmail },
        { followerUserId: session.user.id },
      ],
    },
    orderBy: { createdAt: "desc" },
    take: 50,
    select: {
      id: true,
      publicationId: true,
      followedEmail: true,
      createdAt: true,
    },
  });

  // For each following entry with publicationId, get the publication details
  const followingPublicationIds = following
    .filter((f) => f.publicationId)
    .map((f) => f.publicationId as string);

  const followedPublications = await prisma.publication.findMany({
    where: {
      id: { in: followingPublicationIds },
    },
    select: {
      id: true,
      name: true,
      slug: true,
      logo: true,
      user: {
        select: {
          name: true,
          email: true,
          image: true,
        },
      },
    },
  });

  // Get counts
  const subscriberCount = await prisma.subscriber.count({
    where: { publicationId: publication.id, status: "ACTIVE" },
  });

  const followerCount = await prisma.userFollow.count({
    where: { publicationId: publication.id },
  });

  const followingCount = await prisma.userFollow.count({
    where: {
      OR: [
        { followerEmail: userEmail },
        { followerUserId: session.user.id },
      ],
    },
  });

  // Check which followers this user is following back
  const followerEmails = followers
    .map((f) => f.followerEmail)
    .filter(Boolean) as string[];

  const followingBackStatus = await prisma.userFollow.findMany({
    where: {
      OR: [
        { followerEmail: userEmail },
        { followerUserId: session.user.id },
      ],
      followedEmail: { in: followerEmails },
    },
    select: {
      followedEmail: true,
    },
  });

  const followingBackEmails = new Set(
    followingBackStatus.map((f) => f.followedEmail)
  );

  // Get all unique emails from subscribers, followers, AND following to look up their publications
  const followedEmails = following
    .filter((f) => f.followedEmail && !f.publicationId)
    .map((f) => f.followedEmail as string);

  const allEmails = [
    ...subscribers.map((s) => s.email),
    ...followerEmails,
    ...followedEmails,
  ];

  // Find publications by user email to get handles and logos
  const userPublications = await prisma.publication.findMany({
    where: {
      user: {
        email: { in: allEmails },
      },
    },
    select: {
      name: true,
      slug: true,
      logo: true,
      user: {
        select: {
          email: true,
          name: true,
        },
      },
    },
  });

  // Create a map of email -> publication info
  const emailToPublication = new Map(
    userPublications.map((p) => [
      p.user.email,
      { name: p.user.name || p.name, slug: p.slug, logo: p.logo },
    ])
  );

  return (
    <div className="flex min-h-screen flex-col">
      <DashboardHeader userEmail={session?.user?.email} />
      <div className="flex flex-1">
        <DashboardSidebar />
        <main className="flex-1 p-4 md:p-8 bg-background">
          <ConnectionsClient
      publication={{
        id: publication.id,
        name: publication.name,
        slug: publication.slug,
        logo: publication.logo,
      }}
      subscribers={subscribers.map((sub) => {
        const pubInfo = emailToPublication.get(sub.email);
        return {
          id: sub.id,
          email: sub.email,
          name: [sub.firstName, sub.lastName].filter(Boolean).join(" ") || pubInfo?.name || null,
          handle: pubInfo?.slug || null,
          logo: pubInfo?.logo || null,
          subscribedAt: sub.subscribedAt.toISOString(),
        };
      })}
      followers={followers.map((f) => {
        const pubInfo = emailToPublication.get(f.followerEmail || "");
        return {
          id: f.id,
          email: f.followerEmail || "",
          name: pubInfo?.name || null,
          handle: pubInfo?.slug || null,
          logo: pubInfo?.logo || null,
          followedAt: f.createdAt.toISOString(),
          isFollowingBack: followingBackEmails.has(f.followerEmail || ""),
        };
      })}
      following={following.map((f) => {
        const pub = followedPublications.find((p) => p.id === f.publicationId);
        // For email follows, look up the publication by email
        const emailPubInfo = f.followedEmail ? emailToPublication.get(f.followedEmail) : null;
        return {
          id: f.id,
          type: f.publicationId ? "publication" : "user",
          publicationId: f.publicationId,
          email: f.followedEmail,
          name: pub?.name || emailPubInfo?.name || f.followedEmail || "Unknown",
          logo: pub?.logo || emailPubInfo?.logo || null,
          slug: pub?.slug || emailPubInfo?.slug || null,
          followedAt: f.createdAt.toISOString(),
        };
      })}
      counts={{
        subscribers: subscriberCount,
        followers: followerCount,
        following: followingCount,
      }}
      currentUserEmail={userEmail || ""}
          />
        </main>
      </div>
    </div>
  );
}
