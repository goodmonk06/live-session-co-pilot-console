import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { StepStatus } from '@prisma/client';

const createAgendaStepSchema = z.object({
  sourcePlaybookId: z.string().optional(),
  phaseName: z.string(),
  stepTitle: z.string(),
  plannedStartOffsetMinutes: z.number(),
  plannedDurationMinutes: z.number(),
  status: z.enum(['upcoming', 'active', 'completed']).optional(),
});

// GET /api/sessions/[id]/agenda - Get agenda steps for a session
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const agendaSteps = await prisma.liveSessionAgendaStep.findMany({
      where: {
        sessionId: id,
      },
      orderBy: {
        plannedStartOffsetMinutes: 'asc',
      },
    });

    return NextResponse.json(agendaSteps);
  } catch (error) {
    console.error('Error fetching agenda steps:', error);
    return NextResponse.json(
      { error: 'Failed to fetch agenda steps' },
      { status: 500 }
    );
  }
}

// POST /api/sessions/[id]/agenda - Add an agenda step
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const validatedData = createAgendaStepSchema.parse(body);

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

    const agendaStep = await prisma.liveSessionAgendaStep.create({
      data: {
        sessionId: id,
        sourcePlaybookId: validatedData.sourcePlaybookId,
        phaseName: validatedData.phaseName,
        stepTitle: validatedData.stepTitle,
        plannedStartOffsetMinutes: validatedData.plannedStartOffsetMinutes,
        plannedDurationMinutes: validatedData.plannedDurationMinutes,
        status: validatedData.status as StepStatus || 'upcoming',
      },
    });

    return NextResponse.json(agendaStep, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      );
    }
    console.error('Error creating agenda step:', error);
    return NextResponse.json(
      { error: 'Failed to create agenda step' },
      { status: 500 }
    );
  }
}
