import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/session-cache";

// POST - Follow a publication or user
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { publicationId, email, followerEmail, followedEmail, action } = body;

    const session = await getSession();
    const userId = session?.user?.id;

    // Determine the follower (logged-in user, email param, or followerEmail)
    const follower = userId || email || followerEmail;
    if (!follower) {
      return NextResponse.json(
        { error: "Must be logged in or provide email to follow" },
        { status: 400 }
      );
    }

    // Following a publication
    if (publicationId) {
      // Check if already following
      const existingFollow = await prisma.userFollow.findFirst({
        where: {
          publicationId,
          OR: [
            { followerUserId: userId || undefined },
            { followerEmail: email || followerEmail || undefined },
          ],
        },
      });

      // If explicit unfollow action
      if (action === "unfollow") {
        if (existingFollow) {
          await prisma.userFollow.delete({
            where: { id: existingFollow.id },
          });
        }
        return NextResponse.json({ following: false, message: "Unfollowed" });
      }

      // If explicit follow action
      if (action === "follow") {
        if (!existingFollow) {
          await prisma.userFollow.create({
            data: {
              publicationId,
              followerUserId: userId || null,
              followerEmail: !userId ? (email || followerEmail) : null,
            },
          });
        }
        return NextResponse.json({ following: true, message: "Now following" });
      }

      // Toggle behavior (default)
      if (existingFollow) {
        // Unfollow
        await prisma.userFollow.delete({
          where: { id: existingFollow.id },
        });
        return NextResponse.json({ following: false, message: "Unfollowed" });
      }

      // Create follow
      await prisma.userFollow.create({
        data: {
          publicationId,
          followerUserId: userId || null,
          followerEmail: !userId ? (email || followerEmail) : null,
        },
      });

      return NextResponse.json({ following: true, message: "Now following" });
    }

    // Following an individual user (commenter)
    if (followedEmail) {
      // Can't follow yourself
      if (followerEmail === followedEmail || email === followedEmail) {
        return NextResponse.json(
          { error: "You can't follow yourself" },
          { status: 400 }
        );
      }

      // Check if already following
      const existingFollow = await prisma.userFollow.findFirst({
        where: {
          followedEmail,
          OR: [
            { followerUserId: userId || undefined },
            { followerEmail: followerEmail || email || undefined },
          ],
        },
      });

      // If explicit unfollow action
      if (action === "unfollow") {
        if (existingFollow) {
          await prisma.userFollow.delete({
            where: { id: existingFollow.id },
          });
        }
        return NextResponse.json({ following: false, message: "Unfollowed" });
      }

      // If explicit follow action
      if (action === "follow") {
        if (!existingFollow) {
          await prisma.userFollow.create({
            data: {
              followedEmail,
              followerUserId: userId || null,
              followerEmail: !userId ? (followerEmail || email) : null,
            },
          });
        }
        return NextResponse.json({ following: true, message: "Now following" });
      }

      // Toggle behavior (default)
      if (existingFollow) {
        // Unfollow
        await prisma.userFollow.delete({
          where: { id: existingFollow.id },
        });
        return NextResponse.json({ following: false, message: "Unfollowed" });
      }

      // Create follow
      await prisma.userFollow.create({
        data: {
          followedEmail,
          followerUserId: userId || null,
          followerEmail: !userId ? (followerEmail || email) : null,
        },
      });

      return NextResponse.json({ following: true, message: "Now following" });
    }

    return NextResponse.json(
      { error: "Publication ID or followed email is required" },
      { status: 400 }
    );
  } catch (error) {
    console.error("Error following:", error);
    return NextResponse.json(
      { error: "Failed to follow" },
      { status: 500 }
    );
  }
}

// GET - Check follow status
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const publicationId = searchParams.get("publicationId");
    const email = searchParams.get("email");
    const followedEmail = searchParams.get("followedEmail");

    const session = await getSession();
    const userId = session?.user?.id;

    if (!userId && !email) {
      return NextResponse.json({ following: false });
    }

    // Check following publication
    if (publicationId) {
      const existingFollow = await prisma.userFollow.findFirst({
        where: {
          publicationId,
          OR: [
            { followerUserId: userId || undefined },
            { followerEmail: email || undefined },
          ],
        },
      });
      return NextResponse.json({ following: !!existingFollow });
    }

    // Check following user
    if (followedEmail) {
      const existingFollow = await prisma.userFollow.findFirst({
        where: {
          followedEmail,
          OR: [
            { followerUserId: userId || undefined },
            { followerEmail: email || undefined },
          ],
        },
      });
      return NextResponse.json({ following: !!existingFollow });
    }

    return NextResponse.json({ following: false });
  } catch (error) {
    console.error("Error checking follow status:", error);
    return NextResponse.json({ following: false });
  }
}
