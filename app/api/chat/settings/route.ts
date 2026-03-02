import { NextRequest, NextResponse } from 'next/server';
import { getSession } from "@/lib/session-cache";
import { auth } from '@/lib/auth';
import prisma from '@/lib/prisma';

// PATCH - Update chat settings for a publication
export async function PATCH(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const body = await request.json();
    const { publicationId, chatEnabled, chatAccess, chatThreadAccess } = body;

    if (!publicationId) {
      return NextResponse.json({ error: 'Publication ID required' }, { status: 400 });
    }

    // Verify ownership
    const publication = await prisma.publication.findUnique({
      where: { id: publicationId },
      select: { userId: true },
    });

    if (!publication) {
      return NextResponse.json({ error: 'Publication not found' }, { status: 404 });
    }

    if (publication.userId !== session.user.id) {
      return NextResponse.json({ error: 'Permission denied' }, { status: 403 });
    }

    // Validate enum values
    const validAccessLevels = ['ALL_SUBSCRIBERS', 'PAID_ONLY', 'CONTRIBUTORS_ONLY'];
    if (chatAccess && !validAccessLevels.includes(chatAccess)) {
      return NextResponse.json({ error: 'Invalid chat access level' }, { status: 400 });
    }
    if (chatThreadAccess && !validAccessLevels.includes(chatThreadAccess)) {
      return NextResponse.json({ error: 'Invalid thread access level' }, { status: 400 });
    }

    // Update settings
    const updateData: {
      chatEnabled?: boolean;
      chatAccess?: 'ALL_SUBSCRIBERS' | 'PAID_ONLY' | 'CONTRIBUTORS_ONLY';
      chatThreadAccess?: 'ALL_SUBSCRIBERS' | 'PAID_ONLY' | 'CONTRIBUTORS_ONLY';
    } = {};

    if (typeof chatEnabled === 'boolean') {
      updateData.chatEnabled = chatEnabled;
    }
    if (chatAccess) {
      updateData.chatAccess = chatAccess;
    }
    if (chatThreadAccess) {
      updateData.chatThreadAccess = chatThreadAccess;
    }

    const updatedPublication = await prisma.publication.update({
      where: { id: publicationId },
      data: updateData,
      select: {
        id: true,
        chatEnabled: true,
        chatAccess: true,
        chatThreadAccess: true,
      },
    });

    return NextResponse.json({ publication: updatedPublication });
  } catch (error) {
    console.error('Error updating chat settings:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// GET - Get chat settings for a publication
export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const publicationId = searchParams.get('publicationId');

    if (!publicationId) {
      return NextResponse.json({ error: 'Publication ID required' }, { status: 400 });
    }

    // Verify ownership
    const publication = await prisma.publication.findUnique({
      where: { id: publicationId },
      select: {
        id: true,
        userId: true,
        chatEnabled: true,
        chatAccess: true,
        chatThreadAccess: true,
      },
    });

    if (!publication) {
      return NextResponse.json({ error: 'Publication not found' }, { status: 404 });
    }

    if (publication.userId !== session.user.id) {
      return NextResponse.json({ error: 'Permission denied' }, { status: 403 });
    }

    return NextResponse.json({
      chatEnabled: publication.chatEnabled,
      chatAccess: publication.chatAccess,
      chatThreadAccess: publication.chatThreadAccess,
    });
  } catch (error) {
    console.error('Error fetching chat settings:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
