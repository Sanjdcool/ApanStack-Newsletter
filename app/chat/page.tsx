import { redirect } from "next/navigation";
import { getSession } from "@/lib/session-cache";
import prisma from "@/lib/prisma";
import ChatPageClient from "@/components/chat-page-client";
import { Suspense } from "react";
import { Loader2 } from "lucide-react";

function ChatLoading() {
    return (
        <div className="flex items-center justify-center h-[calc(100vh-200px)]">
            <Loader2 className="h-8 w-8 animate-spin text-green-500" />
        </div>
    );
}

export default async function ChatPage() {
    const session = await getSession();

    if (!session?.user?.email) {
        redirect("/auth/signin");
    }

    // Get the user's own publication
    const ownPublication = await prisma.publication.findFirst({
        where: { userId: session.user.id },
        select: {
            id: true,
            name: true,
            slug: true,
            logo: true,
            description: true,
            chatEnabled: true,
        },
    });

    // Get publications the user is subscribed to
    const subscriptions = await prisma.subscriber.findMany({
        where: {
            email: session.user.email,
            status: "ACTIVE",
        },
        select: {
            publication: {
                select: {
                    id: true,
                    name: true,
                    slug: true,
                    logo: true,
                    description: true,
                    chatEnabled: true,
                },
            },
        },
    });

    // Also get publications the user follows via UserFollow model
    const userFollows = await prisma.userFollow.findMany({
        where: {
            OR: [
                { followerUserId: session.user.id },
                { followerEmail: session.user.email },
            ],
            publicationId: { not: null },
        },
        select: {
            publicationId: true,
        },
    });

    // Get the publication details for followed publications
    const followedPublicationIds = userFollows
        .filter((f) => f.publicationId !== null)
        .map((f) => f.publicationId as string);

    const followedPublications =
        followedPublicationIds.length > 0
            ? await prisma.publication.findMany({
                where: {
                    id: { in: followedPublicationIds },
                    chatEnabled: true,
                },
                select: {
                    id: true,
                    name: true,
                    slug: true,
                    logo: true,
                    description: true,
                    chatEnabled: true,
                },
            })
            : [];

    // Combine and deduplicate subscribed publications
    const subscribedPublications = subscriptions
        .map((s) => s.publication)
        .filter(
            (p): p is NonNullable<typeof p> => p != null && p.chatEnabled === true
        );

    // Merge followed publications with subscribed, avoiding duplicates
    const allSubscribedIds = new Set(subscribedPublications.map((p) => p.id));
    const uniqueFollowedPubs = followedPublications.filter(
        (p) => p != null && !allSubscribedIds.has(p.id)
    );

    const userSubscriptions = [...subscribedPublications, ...uniqueFollowedPubs];

    // Filter out user's own publication from subscriptions
    const filteredSubscriptions = userSubscriptions.filter(
        (p) => p != null && p.id !== ownPublication?.id
    );

    // For sidebar - get all subscriptions
    const sidebarSubscriptions = await prisma.subscriber.findMany({
        where: {
            email: session.user.email,
            status: "ACTIVE",
        },
        include: {
            publication: true,
        },
    });

    return (
        <Suspense fallback={<ChatLoading />}>
            <ChatPageClient
                ownPublication={
                    ownPublication
                        ? {
                            id: ownPublication.id,
                            name: ownPublication.name,
                            slug: ownPublication.slug,
                            logo: ownPublication.logo,
                            description: ownPublication.description,
                            chatEnabled: ownPublication.chatEnabled,
                        }
                        : null
                }
                userSubscriptions={filteredSubscriptions}
                sidebarSubscriptions={JSON.parse(JSON.stringify(sidebarSubscriptions))}
                userName={session.user.name || "User"}
                userEmail={session.user.email}
                userImage={session.user.image || null}
            />
        </Suspense>
    );
}
