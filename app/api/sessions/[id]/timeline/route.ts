import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { ItemType, Prisma } from '@prisma/client';

const createTimelineItemSchema = z.object({
  itemType: z.enum(['note', 'question', 'highlight', 'system']),
  contentMarkdown: z.string().min(1),
  metaJson: z.record(z.any()).optional(),
  ts: z.string().datetime().optional(),
});

// GET /api/sessions/[id]/timeline - Get timeline items for a session
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '100');
    const afterTs = searchParams.get('afterTs');

    const timelineItems = await prisma.liveSessionTimelineItem.findMany({
      where: {
        sessionId: id,
        ...(afterTs ? { ts: { gt: new Date(afterTs) } } : {}),
      },
      orderBy: {
        ts: 'desc',
      },
      take: limit,
    });

    return NextResponse.json(timelineItems);
  } catch (error) {
    console.error('Error fetching timeline items:', error);
    return NextResponse.json(
      { error: 'Failed to fetch timeline items' },
      { status: 500 }
    );
  }
}

// POST /api/sessions/[id]/timeline - Add a timeline item
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const validatedData = createTimelineItemSchema.parse(body);

    // Verify session exists
    const session = await prisma.liveSession.findUnique({
      where: { id },
    });

    if (!session) {
      return NextResponse.json(
        { error: 'Session not found' },
        { status: 404 }
      );
    }

    const timelineItem = await prisma.liveSessionTimelineItem.create({
      data: {
        sessionId: id,
        itemType: validatedData.itemType as ItemType,
        contentMarkdown: validatedData.contentMarkdown,
        metaJson: validatedData.metaJson ? (validatedData.metaJson as unknown as Prisma.InputJsonValue) : undefined,
        ts: validatedData.ts ? new Date(validatedData.ts) : new Date(),
      },
    });

    return NextResponse.json(timelineItem, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      );
    }
    console.error('Error creating timeline item:', error);
    return NextResponse.json(
      { error: 'Failed to create timeline item' },
      { status: 500 }
    );
  }
}
