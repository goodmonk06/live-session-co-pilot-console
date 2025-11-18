import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const updateSessionSchema = z.object({
  title: z.string().min(1).optional(),
  facilitatorName: z.string().min(1).optional(),
  startPlannedAt: z.string().datetime().optional(),
  endPlannedAt: z.string().datetime().optional(),
});

// GET /api/sessions/[id] - Get a specific session
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await prisma.liveSession.findUnique({
      where: { id },
      include: {
        agendaSteps: {
          orderBy: {
            plannedStartOffsetMinutes: 'asc',
          },
        },
        timelineItems: {
          orderBy: {
            ts: 'desc',
          },
          take: 50, // Limit to recent items
        },
      },
    });

    if (!session) {
      return NextResponse.json(
        { error: 'Session not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(session);
  } catch (error) {
    console.error('Error fetching session:', error);
    return NextResponse.json(
      { error: 'Failed to fetch session' },
      { status: 500 }
    );
  }
}

// PATCH /api/sessions/[id] - Update a session
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const validatedData = updateSessionSchema.parse(body);

    const updateData: any = { ...validatedData };
    if (updateData.startPlannedAt) {
      updateData.startPlannedAt = new Date(updateData.startPlannedAt);
    }
    if (updateData.endPlannedAt) {
      updateData.endPlannedAt = new Date(updateData.endPlannedAt);
    }

    const session = await prisma.liveSession.update({
      where: { id },
      data: updateData,
      include: {
        agendaSteps: {
          orderBy: {
            plannedStartOffsetMinutes: 'asc',
          },
        },
        timelineItems: {
          orderBy: {
            ts: 'desc',
          },
          take: 50,
        },
      },
    });

    return NextResponse.json(session);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      );
    }
    console.error('Error updating session:', error);
    return NextResponse.json(
      { error: 'Failed to update session' },
      { status: 500 }
    );
  }
}

// DELETE /api/sessions/[id] - Delete a session
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await prisma.liveSession.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting session:', error);
    return NextResponse.json(
      { error: 'Failed to delete session' },
      { status: 500 }
    );
  }
}
