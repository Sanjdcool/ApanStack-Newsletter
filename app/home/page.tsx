import { redirect } from "next/navigation";
import { getSession } from "@/lib/session-cache";
import prisma from "@/lib/prisma";
import ReaderHomeClient from "@/components/reader-home-client";

export default async function ReaderHomePage() {
    const session = await getSession();

    if (!session?.user?.email) {
        redirect("/auth/signin");
    }

    // Fetch user's subscriptions
    const subscriptions = await prisma.subscriber.findMany({
        where: {
            email: session.user.email,
            status: "ACTIVE",
        },
        include: {
            publication: true,
        },
    });

    const publicationIds = subscriptions.map((sub) => sub.publicationId);

    // Fetch recent posts from subscribed publications
    const posts = await prisma.post.findMany({
        where: {
            publicationId: {
                in: publicationIds.length > 0 ? publicationIds : ["none"], // Prevent empty array error
            },
            status: "PUBLISHED",
        },
        include: {
            publication: true,
        },
        orderBy: {
            publishedAt: "desc",
        },
        take: 20,
    });

    // Fetch suggested publications (not subscribed to)
    const suggestedPublications = await prisma.publication.findMany({
        where: {
            id: {
                notIn: publicationIds.length > 0 ? publicationIds : undefined,
            },
        },
        take: 3,
    });

    return (
        <ReaderHomeClient
            userName={session.user.name || null}
            userEmail={session.user.email || null}
            userImage={session.user.image || null}
            posts={JSON.parse(JSON.stringify(posts))}
            subscriptions={JSON.parse(JSON.stringify(subscriptions))}
            suggestedPublications={JSON.parse(JSON.stringify(suggestedPublications))}
        />
    );
}
