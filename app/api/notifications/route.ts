import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getSession } from "@/lib/session-cache";
import prisma from "@/lib/prisma";

const PAGE_SIZE = 30;

// GET /api/notifications?cursor=<id>&unreadOnly=true
export async function GET(request: NextRequest) {
    try {
        const session = await getSession();
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const cursor = searchParams.get("cursor");
        const unreadOnly = searchParams.get("unreadOnly") === "true";

        const where = {
            userId: session.user.id,
            ...(unreadOnly ? { read: false } : {}),
        };

        const notifications = await prisma.notification.findMany({
            where,
            orderBy: { createdAt: "desc" },
            take: PAGE_SIZE + 1,
            ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
        });

        const hasMore = notifications.length > PAGE_SIZE;
        const items = hasMore ? notifications.slice(0, PAGE_SIZE) : notifications;
        const nextCursor = hasMore ? items[items.length - 1].id : null;

        const unreadCount = await prisma.notification.count({
            where: { userId: session.user.id, read: false },
        });

        return NextResponse.json({ notifications: items, unreadCount, nextCursor });
    } catch (error) {
        console.error("Error fetching notifications:", error);
        return NextResponse.json(
            { error: "Failed to fetch notifications" },
            { status: 500 }
        );
    }
}

// POST /api/notifications — mark one or all as read
// Body: { notificationId } → marks one; body: { all: true } → marks all
export async function POST(request: NextRequest) {
    try {
        const session = await getSession();
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { notificationId, all } = body;

        if (all === true) {
            await prisma.notification.updateMany({
                where: { userId: session.user.id, read: false },
                data: { read: true, readAt: new Date() },
            });
            return NextResponse.json({ success: true });
        }

        if (!notificationId) {
            return NextResponse.json(
                { error: "notificationId or all:true is required" },
                { status: 400 }
            );
        }

        // Only allow marking own notifications
        await prisma.notification.updateMany({
            where: { id: notificationId, userId: session.user.id },
            data: { read: true, readAt: new Date() },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Error marking notification as read:", error);
        return NextResponse.json(
            { error: "Failed to update notification" },
            { status: 500 }
        );
    }
}
