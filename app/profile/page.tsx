import { redirect } from "next/navigation";
import { getSession } from "@/lib/session-cache";
import prisma from "@/lib/prisma";
import ProfilePageClient from "@/components/profile-page-client";

export default async function ProfilePage() {
    const session = await getSession();

    if (!session?.user?.email) {
        redirect("/auth/signin");
    }

    // Fetch user data
    const user = await prisma.user.findUnique({
        where: { email: session.user.email },
        include: {
            publications: true,
        },
    });

    if (!user) {
        redirect("/auth/signin");
    }

    // Fetch user's subscriptions (Following)
    const subscriptions = await prisma.subscriber.findMany({
        where: {
            email: session.user.email,
            status: "ACTIVE",
        },
        include: {
            publication: true,
        },
    });

    // Fetch user's posts from their first publication
    const publication = user.publications[0];
    const posts = publication
        ? await prisma.post.findMany({
            where: {
                publicationId: publication.id,
                status: "PUBLISHED",
            },
            orderBy: {
                publishedAt: "desc",
            },
            take: 10,
        })
        : [];

    return (
        <ProfilePageClient
            user={JSON.parse(JSON.stringify(user))}
            publication={publication ? JSON.parse(JSON.stringify(publication)) : null}
            subscriptions={JSON.parse(JSON.stringify(subscriptions))}
            posts={JSON.parse(JSON.stringify(posts))}
        />
    );
}
