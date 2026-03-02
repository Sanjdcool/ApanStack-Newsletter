import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/session-cache";

/** Update or create a ReadingStreak record for a logged-in user. */
async function updateReadingStreak(userId: string): Promise<void> {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const streak = await prisma.readingStreak.findUnique({
      where: { userId },
    });

    if (!streak) {
      await prisma.readingStreak.create({
        data: {
          userId,
          currentStreak: 1,
          longestStreak: 1,
          lastReadDate: today,
          streakStartDate: today,
        },
      });
      return;
    }

    const lastRead = streak.lastReadDate ? new Date(streak.lastReadDate) : null;
    if (lastRead) lastRead.setHours(0, 0, 0, 0);

    const alreadyReadToday = lastRead?.getTime() === today.getTime();
    if (alreadyReadToday) return; // Streak already incremented today

    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const readYesterday = lastRead?.getTime() === yesterday.getTime();

    const newCurrent = readYesterday ? streak.currentStreak + 1 : 1;
    const newLongest = Math.max(newCurrent, streak.longestStreak);

    await prisma.readingStreak.update({
      where: { userId },
      data: {
        currentStreak: newCurrent,
        longestStreak: newLongest,
        lastReadDate: today,
        ...(newCurrent === 1 ? { streakStartDate: today } : {}),
      },
    });
  } catch (err) {
    // Never let streak logic break the view endpoint
    console.error("[ReadingStreak] Failed to update:", err);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { slug, email } = body;

    if (!slug) {
      return NextResponse.json(
        { error: "Slug is required" },
        { status: 400 }
      );
    }

    // Get session for user info
    const session = await getSession();
    const userId = session?.user?.id;
    const userEmail = email || session?.user?.email;

    // Find the post
    const post = await prisma.post.findFirst({
      where: { slug },
      select: { id: true }
    });

    if (post) {
      // Increment view count
      await prisma.post.update({
        where: { id: post.id },
        data: {
          viewCount: {
            increment: 1
          }
        }
      });

      // Record in reading history if we have user info
      if (userId || userEmail) {
        await prisma.postView.upsert({
          where: userId 
            ? { postId_userId: { postId: post.id, userId } }
            : { postId_email: { postId: post.id, email: userEmail! } },
          create: {
            postId: post.id,
            userId: userId || null,
            email: userId ? null : userEmail,
          },
          update: {
            updatedAt: new Date(), // Update the timestamp for "last read"
          },
        });
      }

      // Update reading streak for authenticated users
      if (userId) {
        await updateReadingStreak(userId);
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error incrementing view count:", error);
    return NextResponse.json(
      { error: "Failed to update view count" },
      { status: 500 }
    );
  }
}

