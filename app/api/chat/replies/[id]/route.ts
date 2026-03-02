import { NextRequest, NextResponse } from 'next/server';
import { getSession } from "@/lib/session-cache";
import { auth } from '@/lib/auth';
import prisma from '@/lib/prisma';

// PATCH - Edit a reply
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
    const { content } = body;

    if (!content?.trim()) {
      return NextResponse.json({ error: 'Content required' }, { status: 400 });
    }

    if (content.length > 3000) {
      return NextResponse.json({ error: 'Reply too long (max 3000 characters)' }, { status: 400 });
    }

    const reply = await prisma.chatReply.findUnique({
      where: { id },
      include: {
        thread: {
          include: {
            publication: {
              select: { userId: true },
            },
          },
        },
      },
    });

    if (!reply) {
      return NextResponse.json({ error: 'Reply not found' }, { status: 404 });
    }

    const isOwner = session.user.id === reply.thread.publication.userId;
    const isAuthor = session.user.id === reply.authorId;

    if (!isOwner && !isAuthor) {
      return NextResponse.json({ error: 'Permission denied' }, { status: 403 });
    }

    const updatedReply = await prisma.chatReply.update({
      where: { id },
      data: { content: content.trim() },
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

    return NextResponse.json({ reply: updatedReply });
  } catch (error) {
    console.error('Error updating reply:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// DELETE - Soft delete a reply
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

    const reply = await prisma.chatReply.findUnique({
      where: { id },
      include: {
        thread: {
          include: {
            publication: {
              select: { userId: true },
            },
          },
        },
      },
    });

    if (!reply) {
      return NextResponse.json({ error: 'Reply not found' }, { status: 404 });
    }

    const isOwner = session.user.id === reply.thread.publication.userId;
    const isAuthor = session.user.id === reply.authorId;

    if (!isOwner && !isAuthor) {
      return NextResponse.json({ error: 'Permission denied' }, { status: 403 });
    }

    // Soft delete
    await prisma.chatReply.update({
      where: { id },
      data: { isDeleted: true },
    });

    // Decrement thread reply count
    await prisma.chatThread.update({
      where: { id: reply.threadId },
      data: {
        replyCount: { decrement: 1 },
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting reply:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
