import { redirect } from "next/navigation";
import { getSession } from "@/lib/session-cache";
import prisma from "@/lib/prisma";
import LibraryClient from "@/components/library-client";

export default async function LibraryPage() {
    const session = await getSession();

    if (!session?.user?.email) {
        redirect("/auth/signin");
    }

    // Fetch user's subscriptions for sidebar
    const subscriptions = await prisma.subscriber.findMany({
        where: {
            email: session.user.email,
            status: "ACTIVE",
        },
        include: {
            publication: true,
        },
    });

    return (
        <LibraryClient
            userName={session.user.name || "User"}
            userEmail={session.user.email}
            userImage={session.user.image || null}
            subscriptions={JSON.parse(JSON.stringify(subscriptions))}
        />
    );
}
