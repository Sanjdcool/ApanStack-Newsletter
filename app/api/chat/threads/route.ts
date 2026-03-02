import { NextRequest, NextResponse } from 'next/server';
import { getSession } from "@/lib/session-cache";
import { auth } from '@/lib/auth';
import prisma from '@/lib/prisma';

// GET - Fetch threads for a publication
export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    const { searchParams } = new URL(request.url);
    const publicationId = searchParams.get('publicationId');
    const cursor = searchParams.get('cursor');
    const limit = parseInt(searchParams.get('limit') || '20');

    if (!publicationId) {
      return NextResponse.json({ error: 'Publication ID required' }, { status: 400 });
    }

    // Get publication with chat settings
    const publication = await prisma.publication.findUnique({
      where: { id: publicationId },
      select: {
        id: true,
        chatEnabled: true,
        chatAccess: true,
        chatThreadAccess: true,
        userId: true,
      },
    });

    if (!publication) {
      return NextResponse.json({ error: 'Publication not found' }, { status: 404 });
    }

    if (!publication.chatEnabled) {
      return NextResponse.json({ error: 'Chat is disabled for this publication' }, { status: 403 });
    }

    // Check access permissions
    const userEmail = session?.user?.email;
    const userId = session?.user?.id;
    let canAccess = false;
    let isPaidSubscriber = false;
    let isOwner = userId === publication.userId;

    if (isOwner) {
      canAccess = true;
    } else if (userEmail || userId) {
      // Check if user is a subscriber via Subscriber model
      const subscriber = userEmail ? await prisma.subscriber.findFirst({
        where: {
          publicationId,
          email: userEmail,
          status: 'ACTIVE',
        },
      }) : null;

      // Also check if user follows this publication via UserFollow model
      const userFollow = await prisma.userFollow.findFirst({
        where: {
          publicationId,
          OR: [
            ...(userId ? [{ followerUserId: userId }] : []),
            ...(userEmail ? [{ followerEmail: userEmail }] : []),
          ],
        },
      });

      // User has access if they are either a subscriber OR a follower
      if (subscriber || userFollow) {
        isPaidSubscriber = subscriber?.subscriptionType === 'PAID';
        
        switch (publication.chatAccess) {
          case 'ALL_SUBSCRIBERS':
            canAccess = true;
            break;
          case 'PAID_ONLY':
            canAccess = isPaidSubscriber;
            break;
          case 'CONTRIBUTORS_ONLY':
            canAccess = false;
            break;
          default:
            canAccess = true; // Default to allowing access
            break;
        }
      }
    }

    if (!canAccess) {
      return NextResponse.json({ 
        error: 'Subscribe to access this chat',
        requiresSubscription: true,
        requiresPaid: publication.chatAccess === 'PAID_ONLY'
      }, { status: 403 });
    }

    // Fetch threads with pagination
    const threads = await prisma.chatThread.findMany({
      where: {
        publicationId,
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
        replies: {
          where: {
            isDeleted: false,
            depth: 1, // Only get direct replies for preview
          },
          take: 3,
          orderBy: { createdAt: 'desc' },
          include: {
            author: {
              select: {
                id: true,
                name: true,
                image: true,
              },
            },
          },
        },
        reactions: true,
        _count: {
          select: {
            replies: {
              where: { isDeleted: false },
            },
          },
        },
      },
      orderBy: [
        { isPinned: 'desc' },
        { createdAt: 'desc' },
      ],
      take: limit + 1,
      ...(cursor && { cursor: { id: cursor }, skip: 1 }),
    });

    const hasMore = threads.length > limit;
    if (hasMore) threads.pop();

    // Get read status for current user
    let readStatuses: Record<string, Date> = {};
    if (session?.user?.id) {
      const statuses = await prisma.chatReadStatus.findMany({
        where: {
          userId: session.user.id,
          threadId: { in: threads.map((t: { id: string }) => t.id) },
        },
      });
      readStatuses = statuses.reduce((acc: Record<string, Date>, s: { threadId: string; lastReadAt: Date }) => {
        acc[s.threadId] = s.lastReadAt;
        return acc;
      }, {} as Record<string, Date>);
    }

    // Process threads with reactions, reply authors, and unread status
    const processedThreads = threads.map((thread: typeof threads[0]) => {
      // Group reactions by emoji
      const reactionCounts: Record<string, { count: number; hasReacted: boolean }> = {};
      if (thread.reactions) {
        thread.reactions.forEach((reaction: { emoji: string; userId: string }) => {
          if (!reactionCounts[reaction.emoji]) {
            reactionCounts[reaction.emoji] = { count: 0, hasReacted: false };
          }
          reactionCounts[reaction.emoji].count++;
          if (session?.user?.id && reaction.userId === session.user.id) {
            reactionCounts[reaction.emoji].hasReacted = true;
          }
        });
      }

      const reactions = Object.entries(reactionCounts).map(([emoji, data]) => ({
        emoji,
        count: data.count,
        hasReacted: data.hasReacted,
      }));

      // Get unique reply authors for avatar stack
      const replyAuthors = thread.replies
        .map((r: { author: { id: string; name: string | null; image: string | null } | null }) => r.author)
        .filter((a: { id: string; name: string | null; image: string | null } | null): a is { id: string; name: string | null; image: string | null } => a !== null)
        .filter((a: { id: string }, i: number, arr: { id: string }[]) => arr.findIndex((x: { id: string }) => x.id === a.id) === i)
        .slice(0, 3);

      return {
        ...thread,
        reactions,
        replyAuthors,
        replyCount: thread._count?.replies || 0,
        hasUnread: readStatuses[thread.id] 
          ? new Date(thread.updatedAt) > readStatuses[thread.id]
          : true,
      };
    });

    return NextResponse.json({
      threads: processedThreads,
      hasMore,
      nextCursor: hasMore ? threads[threads.length - 1]?.id : null,
      permissions: {
        canPost: isOwner || (
          publication.chatThreadAccess === 'ALL_SUBSCRIBERS' ||
          (publication.chatThreadAccess === 'PAID_ONLY' && isPaidSubscriber)
        ),
        isPaidSubscriber,
        isOwner,
      },
    });
  } catch (error) {
    console.error('Error fetching chat threads:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST - Create a new thread
export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const body = await request.json();
    const { publicationId, content } = body;

    if (!publicationId || !content?.trim()) {
      return NextResponse.json({ error: 'Publication ID and content required' }, { status: 400 });
    }

    if (content.length > 5000) {
      return NextResponse.json({ error: 'Content too long (max 5000 characters)' }, { status: 400 });
    }

    // Get publication
    const publication = await prisma.publication.findUnique({
      where: { id: publicationId },
      select: {
        id: true,
        chatEnabled: true,
        chatThreadAccess: true,
        userId: true,
      },
    });

    if (!publication) {
      return NextResponse.json({ error: 'Publication not found' }, { status: 404 });
    }

    if (!publication.chatEnabled) {
      return NextResponse.json({ error: 'Chat is disabled for this publication' }, { status: 403 });
    }

    // Check posting permissions
    const isOwner = session.user.id === publication.userId;
    let canPost = false;

    if (isOwner) {
      canPost = true;
    } else {
      // Check Subscriber model
      const subscriber = await prisma.subscriber.findFirst({
        where: {
          publicationId,
          email: session.user.email,
          status: 'ACTIVE',
        },
      });

      // Also check UserFollow model
      const userFollow = await prisma.userFollow.findFirst({
        where: {
          publicationId,
          OR: [
            ...(session.user.id ? [{ followerUserId: session.user.id }] : []),
            { followerEmail: session.user.email },
          ],
        },
      });

      // User can post if they are either a subscriber OR a follower
      if (subscriber || userFollow) {
        const isPaid = subscriber?.subscriptionType === 'PAID';
        
        switch (publication.chatThreadAccess) {
          case 'ALL_SUBSCRIBERS':
            canPost = true;
            break;
          case 'PAID_ONLY':
            canPost = isPaid;
            break;
          case 'CONTRIBUTORS_ONLY':
            canPost = false;
            break;
          default:
            canPost = true; // Default to allowing posting
            break;
        }
      }
    }

    if (!canPost) {
      return NextResponse.json({ error: 'You do not have permission to post' }, { status: 403 });
    }

    // Create the thread
    const thread = await prisma.chatThread.create({
      data: {
        publicationId,
        authorId: session.user.id || null,
        authorEmail: session.user.email,
        content: content.trim(),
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

    return NextResponse.json({ thread }, { status: 201 });
  } catch (error) {
    console.error('Error creating chat thread:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
