import { redirect } from "next/navigation";
import { getSession } from "@/lib/session-cache";
import prisma from "@/lib/prisma";
import UserPostsClient from "@/components/user-posts-client";

export default async function UserPostsPage() {
    const session = await getSession();

    if (!session?.user?.id) {
        redirect("/auth/signin");
    }

    // Fetch user's publication and posts
    const publication = await prisma.publication.findFirst({
        where: { userId: session.user.id },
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
                    scheduledAt: true,
                    createdAt: true,
                    updatedAt: true,
                },
            },
        },
    });

    // Fetch user's subscriptions for sidebar
    const subscriptions = await prisma.subscriber.findMany({
        where: {
            email: session.user.email || "",
            status: "ACTIVE",
        },
        include: {
            publication: true,
        },
    });

    const posts = publication?.posts || [];

    return (
        <UserPostsClient
            posts={JSON.parse(JSON.stringify(posts))}
            publicationName={publication?.name || "My Publication"}
            userName={session.user.name || "User"}
            userEmail={session.user.email || ""}
            userImage={session.user.image || null}
            subscriptions={JSON.parse(JSON.stringify(subscriptions))}
        />
    );
}
