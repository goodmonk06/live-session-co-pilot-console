import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const createSessionSchema = z.object({
  externalRef: z.string().optional(),
  title: z.string().min(1),
  facilitatorName: z.string().min(1),
  startPlannedAt: z.string().datetime(),
  endPlannedAt: z.string().datetime(),
  agendaSteps: z.array(z.object({
    sourcePlaybookId: z.string().optional(),
    phaseName: z.string(),
    stepTitle: z.string(),
    plannedStartOffsetMinutes: z.number(),
    plannedDurationMinutes: z.number(),
  })).optional(),
});

// GET /api/sessions - List all sessions
export async function GET() {
  try {
    const sessions = await prisma.liveSession.findMany({
      include: {
        _count: {
          select: {
            timelineItems: true,
            agendaSteps: true,
          },
        },
      },
      orderBy: {
        startPlannedAt: 'desc',
      },
    });

    return NextResponse.json(sessions);
  } catch (error) {
    console.error('Error fetching sessions:', error);
    return NextResponse.json(
      { error: 'Failed to fetch sessions' },
      { status: 500 }
    );
  }
}

// POST /api/sessions - Create a new session
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = createSessionSchema.parse(body);

    const { agendaSteps, ...sessionData } = validatedData;

    const session = await prisma.liveSession.create({
      data: {
        ...sessionData,
        startPlannedAt: new Date(sessionData.startPlannedAt),
        endPlannedAt: new Date(sessionData.endPlannedAt),
        agendaSteps: agendaSteps ? {
          create: agendaSteps,
        } : undefined,
      },
      include: {
        agendaSteps: {
          orderBy: {
            plannedStartOffsetMinutes: 'asc',
          },
        },
        timelineItems: true,
      },
    });

    return NextResponse.json(session, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      );
    }
    console.error('Error creating session:', error);
    return NextResponse.json(
      { error: 'Failed to create session' },
      { status: 500 }
    );
  }
}
