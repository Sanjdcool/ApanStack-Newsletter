import { redirect } from "next/navigation";
import { getSession } from "@/lib/session-cache";
import prisma from "@/lib/prisma";
import StatsClient from "@/components/stats-client";

export default async function StatsPage() {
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
                where: {
                    status: "PUBLISHED",
                },
                orderBy: { publishedAt: "desc" },
                select: {
                    id: true,
                    title: true,
                    slug: true,
                    excerpt: true,
                    publishedAt: true,
                    createdAt: true,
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
        <StatsClient
            posts={JSON.parse(JSON.stringify(posts))}
            userName={session.user.name || "User"}
            userEmail={session.user.email || ""}
            userImage={session.user.image || null}
            subscriptions={JSON.parse(JSON.stringify(subscriptions))}
        />
    );
}
