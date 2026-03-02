import { NextRequest, NextResponse } from 'next/server';
import { getSession } from "@/lib/session-cache";
import { auth } from '@/lib/auth';
import prisma from '@/lib/prisma';

const MAX_REPLY_DEPTH = 3;

// POST - Create a reply to a thread or another reply
export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const body = await request.json();
    const { threadId, parentReplyId, content } = body;

    if (!threadId || !content?.trim()) {
      return NextResponse.json({ error: 'Thread ID and content required' }, { status: 400 });
    }

    if (content.length > 3000) {
      return NextResponse.json({ error: 'Reply too long (max 3000 characters)' }, { status: 400 });
    }

    // Get thread with publication info
    const thread = await prisma.chatThread.findUnique({
      where: { id: threadId, isDeleted: false },
      include: {
        publication: {
          select: {
            id: true,
            chatEnabled: true,
            chatThreadAccess: true,
            userId: true,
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

    if (thread.isLocked) {
      return NextResponse.json({ error: 'Thread is locked' }, { status: 403 });
    }

    // Check reply permissions
    const isOwner = session.user.id === thread.publication.userId;
    let canReply = false;

    if (isOwner) {
      canReply = true;
    } else {
      const subscriber = await prisma.subscriber.findFirst({
        where: {
          publicationId: thread.publicationId,
          email: session.user.email,
          status: 'ACTIVE',
        },
      });

      if (subscriber) {
        const isPaid = subscriber.subscriptionType === 'PAID';
        
        switch (thread.publication.chatThreadAccess) {
          case 'ALL_SUBSCRIBERS':
            canReply = true;
            break;
          case 'PAID_ONLY':
            canReply = isPaid;
            break;
          case 'CONTRIBUTORS_ONLY':
            canReply = false;
            break;
        }
      }
    }

    if (!canReply) {
      return NextResponse.json({ error: 'You do not have permission to reply' }, { status: 403 });
    }

    // Determine depth
    let depth = 1;
    let rootReplyId: string | null = null;

    if (parentReplyId) {
      const parentReply = await prisma.chatReply.findUnique({
        where: { id: parentReplyId },
      });

      if (!parentReply || parentReply.threadId !== threadId) {
        return NextResponse.json({ error: 'Parent reply not found' }, { status: 404 });
      }

      depth = parentReply.depth + 1;
      
      // Limit nesting depth
      if (depth > MAX_REPLY_DEPTH) {
        // If max depth reached, reply at max depth level
        depth = MAX_REPLY_DEPTH;
      }

      // Track root reply for proper threading
      rootReplyId = parentReply.rootReplyId || parentReply.id;
    }

    // Create the reply
    const reply = await prisma.chatReply.create({
      data: {
        threadId,
        parentReplyId: parentReplyId || null,
        rootReplyId,
        authorId: session.user.id || null,
        authorEmail: session.user.email,
        content: content.trim(),
        depth,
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
    });

    // Update thread reply count and timestamp
    await prisma.chatThread.update({
      where: { id: threadId },
      data: {
        replyCount: { increment: 1 },
        updatedAt: new Date(),
      },
    });

    return NextResponse.json({ reply }, { status: 201 });
  } catch (error) {
    console.error('Error creating reply:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// GET - Fetch replies for pagination (load more)
export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    const { searchParams } = new URL(request.url);
    const threadId = searchParams.get('threadId');
    const parentReplyId = searchParams.get('parentReplyId');
    const cursor = searchParams.get('cursor');
    const limit = parseInt(searchParams.get('limit') || '20');

    if (!threadId) {
      return NextResponse.json({ error: 'Thread ID required' }, { status: 400 });
    }

    // Verify thread access (simplified check)
    const thread = await prisma.chatThread.findUnique({
      where: { id: threadId, isDeleted: false },
      include: {
        publication: {
          select: {
            chatEnabled: true,
            chatAccess: true,
            userId: true,
          },
        },
      },
    });

    if (!thread || !thread.publication.chatEnabled) {
      return NextResponse.json({ error: 'Thread not found or chat disabled' }, { status: 404 });
    }

    // Fetch replies
    const replies = await prisma.chatReply.findMany({
      where: {
        threadId,
        isDeleted: false,
        ...(parentReplyId ? { parentReplyId } : { parentReplyId: null }),
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
        _count: {
          select: {
            childReplies: {
              where: { isDeleted: false },
            },
          },
        },
      },
      orderBy: { createdAt: 'asc' },
      take: limit + 1,
      ...(cursor && { cursor: { id: cursor }, skip: 1 }),
    });

    const hasMore = replies.length > limit;
    if (hasMore) replies.pop();

    return NextResponse.json({
      replies,
      hasMore,
      nextCursor: hasMore ? replies[replies.length - 1]?.id : null,
    });
  } catch (error) {
    console.error('Error fetching replies:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
