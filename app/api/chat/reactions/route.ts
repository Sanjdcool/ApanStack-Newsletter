import { NextRequest, NextResponse } from 'next/server';
import { getSession } from "@/lib/session-cache";
import { auth } from '@/lib/auth';
import prisma from '@/lib/prisma';

// POST - Add/toggle a reaction
export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const body = await request.json();
    const { threadId, replyId, emoji } = body;

    if (!emoji) {
      return NextResponse.json({ error: 'Emoji required' }, { status: 400 });
    }

    if (!threadId && !replyId) {
      return NextResponse.json({ error: 'Thread ID or Reply ID required' }, { status: 400 });
    }

    // Check if reaction already exists
    const existingReaction = await prisma.chatReaction.findFirst({
      where: {
        ...(threadId ? { threadId } : {}),
        ...(replyId ? { replyId } : {}),
        userId: session.user.id!,
        emoji,
      },
    });

    if (existingReaction) {
      // Remove the reaction (toggle off)
      await prisma.chatReaction.delete({
        where: { id: existingReaction.id },
      });
      return NextResponse.json({ removed: true });
    }

    // Add new reaction
    const reaction = await prisma.chatReaction.create({
      data: {
        threadId: threadId || null,
        replyId: replyId || null,
        userId: session.user.id!,
        userEmail: session.user.email,
        emoji,
      },
    });

    return NextResponse.json({ reaction }, { status: 201 });
  } catch (error) {
    console.error('Error handling reaction:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// GET - Get reactions for a thread or reply
export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    const { searchParams } = new URL(request.url);
    const threadId = searchParams.get('threadId');
    const replyId = searchParams.get('replyId');

    if (!threadId && !replyId) {
      return NextResponse.json({ error: 'Thread ID or Reply ID required' }, { status: 400 });
    }

    const reactions = await prisma.chatReaction.findMany({
      where: {
        ...(threadId ? { threadId } : {}),
        ...(replyId ? { replyId } : {}),
      },
    });

    // Group reactions by emoji
    const reactionCounts: Record<string, { count: number; hasReacted: boolean }> = {};
    
    reactions.forEach((reaction) => {
      if (!reactionCounts[reaction.emoji]) {
        reactionCounts[reaction.emoji] = { count: 0, hasReacted: false };
      }
      reactionCounts[reaction.emoji].count++;
      if (session?.user?.id && reaction.userId === session.user.id) {
        reactionCounts[reaction.emoji].hasReacted = true;
      }
    });

    const groupedReactions = Object.entries(reactionCounts).map(([emoji, data]) => ({
      emoji,
      count: data.count,
      hasReacted: data.hasReacted,
    }));

    return NextResponse.json({ reactions: groupedReactions });
  } catch (error) {
    console.error('Error fetching reactions:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
