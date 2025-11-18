import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { StepStatus } from '@prisma/client';

const updateAgendaStepSchema = z.object({
  phaseName: z.string().optional(),
  stepTitle: z.string().optional(),
  plannedStartOffsetMinutes: z.number().optional(),
  plannedDurationMinutes: z.number().optional(),
  status: z.enum(['upcoming', 'active', 'completed']).optional(),
});

// PATCH /api/sessions/[id]/agenda/[stepId] - Update an agenda step
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; stepId: string }> }
) {
  try {
    const { id, stepId } = await params;
    const body = await request.json();
    const validatedData = updateAgendaStepSchema.parse(body);

    // Verify the step belongs to this session
    const existingStep = await prisma.liveSessionAgendaStep.findFirst({
      where: {
        id: stepId,
        sessionId: id,
      },
    });

    if (!existingStep) {
      return NextResponse.json(
        { error: 'Agenda step not found' },
        { status: 404 }
      );
    }

    const updateData: any = { ...validatedData };
    if (updateData.status) {
      updateData.status = updateData.status as StepStatus;
    }

    const agendaStep = await prisma.liveSessionAgendaStep.update({
      where: { id: stepId },
      data: updateData,
    });

    return NextResponse.json(agendaStep);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      );
    }
    console.error('Error updating agenda step:', error);
    return NextResponse.json(
      { error: 'Failed to update agenda step' },
      { status: 500 }
    );
  }
}

// DELETE /api/sessions/[id]/agenda/[stepId] - Delete an agenda step
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; stepId: string }> }
) {
  try {
    const { id, stepId } = await params;
    // Verify the step belongs to this session
    const existingStep = await prisma.liveSessionAgendaStep.findFirst({
      where: {
        id: stepId,
        sessionId: id,
      },
    });

    if (!existingStep) {
      return NextResponse.json(
        { error: 'Agenda step not found' },
        { status: 404 }
      );
    }

    await prisma.liveSessionAgendaStep.delete({
      where: { id: stepId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting agenda step:', error);
    return NextResponse.json(
      { error: 'Failed to delete agenda step' },
      { status: 500 }
    );
  }
}
