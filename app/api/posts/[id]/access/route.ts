import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/session-cache";

/**
 * GET /api/posts/[id]/access
 * Check whether the current user can view a paid post.
 *
 * Returns { canAccess: boolean, reason?: string }
 */
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  const post = await prisma.post.findUnique({
    where: { id },
    select: {
      id: true,
      isPaidContent: true,
      publicationId: true,
      publication: { select: { userId: true } },
    },
  });

  if (!post) {
    return NextResponse.json({ error: "Post not found" }, { status: 404 });
  }

  // Free posts — always accessible
  if (!post.isPaidContent) {
    return NextResponse.json({ canAccess: true });
  }

  const session = await getSession();

  // Not logged in — cannot access paid content
  if (!session?.user?.id) {
    return NextResponse.json({ canAccess: false, reason: "unauthenticated" });
  }

  // Publication owner always has access
  if (session.user.id === post.publication.userId) {
    return NextResponse.json({ canAccess: true });
  }

  // Check if the viewer has an active PAID subscription to this publication
  const paidSub = await prisma.subscriber.findFirst({
    where: {
      publicationId: post.publicationId,
      email: session.user.email!,
      status: "ACTIVE",
      subscriptionType: "PAID",
    },
    select: { id: true },
  });

  if (paidSub) {
    return NextResponse.json({ canAccess: true });
  }

  return NextResponse.json({ canAccess: false, reason: "not_subscribed" });
}
