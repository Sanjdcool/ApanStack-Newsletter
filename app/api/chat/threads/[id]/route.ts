import { NextRequest, NextResponse } from 'next/server';
import { getSession } from "@/lib/session-cache";
import { auth } from '@/lib/auth';
import prisma from '@/lib/prisma';

// GET - Fetch a single thread with all replies
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    const { id } = await params;

    const thread = await prisma.chatThread.findUnique({
      where: { id, isDeleted: false },
      include: {
        publication: {
          select: {
            id: true,
            chatEnabled: true,
            chatAccess: true,
            chatThreadAccess: true,
            userId: true,
            name: true,
          },
        },
        author: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
      },
    });

    if (!thread) {
      return NextResponse.json({ error: 'Thread not found' }, { status: 404 });
    }

    if (!thread.publication.chatEnabled) {
      return NextResponse.json({ error: 'Chat is disabled' }, { status: 403 });
    }

    // Check access permissions
    const userEmail = session?.user?.email;
    let canAccess = false;
    let isPaidSubscriber = false;
    let isOwner = session?.user?.id === thread.publication.userId;

    if (isOwner) {
      canAccess = true;
    } else if (userEmail) {
      const subscriber = await prisma.subscriber.findFirst({
        where: {
          publicationId: thread.publicationId,
          email: userEmail,
          status: 'ACTIVE',
        },
      });

      if (subscriber) {
        isPaidSubscriber = subscriber.subscriptionType === 'PAID';
        
        switch (thread.publication.chatAccess) {
          case 'ALL_SUBSCRIBERS':
            canAccess = true;
            break;
          case 'PAID_ONLY':
            canAccess = isPaidSubscriber;
            break;
          case 'CONTRIBUTORS_ONLY':
            canAccess = false;
            break;
        }
      }
    }

    if (!canAccess) {
      return NextResponse.json({ 
        error: 'Subscribe to access this chat',
        requiresSubscription: true,
      }, { status: 403 });
    }

    // Fetch all replies for the thread (nested structure)
    const replies = await prisma.chatReply.findMany({
      where: {
        threadId: id,
        isDeleted: false,
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    // Build nested reply structure (up to 3 levels)
    const replyMap = new Map<string, typeof replies[0] & { children: typeof replies }>();
    const topLevelReplies: (typeof replies[0] & { children: typeof replies })[] = [];

    // Initialize all replies with children array
    replies.forEach(reply => {
      replyMap.set(reply.id, { ...reply, children: [] });
    });

    // Build tree structure
    replies.forEach(reply => {
      const replyWithChildren = replyMap.get(reply.id)!;
      if (reply.parentReplyId) {
        const parent = replyMap.get(reply.parentReplyId);
        if (parent) {
          parent.children.push(replyWithChildren);
        } else {
          topLevelReplies.push(replyWithChildren);
        }
      } else {
        topLevelReplies.push(replyWithChildren);
      }
    });

    // Mark as read if user is logged in
    if (session?.user?.id) {
      await prisma.chatReadStatus.upsert({
        where: {
          threadId_userId: {
            threadId: id,
            userId: session.user.id,
          },
        },
        update: {
          lastReadAt: new Date(),
        },
        create: {
          threadId: id,
          userId: session.user.id,
        },
      });
    }

    return NextResponse.json({
      thread: {
        ...thread,
        replies: topLevelReplies,
        replyCount: replies.length,
      },
      permissions: {
        canReply: canAccess && (
          isOwner ||
          thread.publication.chatThreadAccess === 'ALL_SUBSCRIBERS' ||
          (thread.publication.chatThreadAccess === 'PAID_ONLY' && isPaidSubscriber)
        ),
        canPin: isOwner,
        canLock: isOwner,
        canDelete: isOwner,
        isPaidSubscriber,
        isOwner,
      },
    });
  } catch (error) {
    console.error('Error fetching thread:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// PATCH - Update thread (pin, lock, edit)
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const { isPinned, isLocked, content } = body;

    const thread = await prisma.chatThread.findUnique({
      where: { id },
      include: {
        publication: {
          select: { userId: true },
        },
      },
    });

    if (!thread) {
      return NextResponse.json({ error: 'Thread not found' }, { status: 404 });
    }

    const isOwner = session.user.id === thread.publication.userId;
    const isAuthor = session.user.id === thread.authorId;

    // Only owner can pin/lock
    if ((isPinned !== undefined || isLocked !== undefined) && !isOwner) {
      return NextResponse.json({ error: 'Permission denied' }, { status: 403 });
    }

    // Only author or owner can edit content
    if (content !== undefined && !isOwner && !isAuthor) {
      return NextResponse.json({ error: 'Permission denied' }, { status: 403 });
    }

    const updateData: { isPinned?: boolean; isLocked?: boolean; content?: string } = {};
    if (isPinned !== undefined) updateData.isPinned = isPinned;
    if (isLocked !== undefined) updateData.isLocked = isLocked;
    if (content !== undefined) updateData.content = content.trim();

    const updatedThread = await prisma.chatThread.update({
      where: { id },
      data: updateData,
      include: {
        author: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
      },
    });

    return NextResponse.json({ thread: updatedThread });
  } catch (error) {
    console.error('Error updating thread:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// DELETE - Soft delete thread
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const { id } = await params;

    const thread = await prisma.chatThread.findUnique({
      where: { id },
      include: {
        publication: {
          select: { userId: true },
        },
      },
    });

    if (!thread) {
      return NextResponse.json({ error: 'Thread not found' }, { status: 404 });
    }

    const isOwner = session.user.id === thread.publication.userId;
    const isAuthor = session.user.id === thread.authorId;

    if (!isOwner && !isAuthor) {
      return NextResponse.json({ error: 'Permission denied' }, { status: 403 });
    }

    // Soft delete
    await prisma.chatThread.update({
      where: { id },
      data: { isDeleted: true },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting thread:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
