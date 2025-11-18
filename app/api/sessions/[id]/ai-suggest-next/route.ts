import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { Prisma } from '@prisma/client';
import { generateSuggestions } from '@/lib/ai/anthropic';

// POST /api/sessions/[id]/ai-suggest-next - Get AI suggestions
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    // Fetch session with current agenda step and recent timeline
    const session = await prisma.liveSession.findUnique({
      where: { id },
      include: {
        agendaSteps: {
          where: { status: 'active' },
          take: 1,
        },
        timelineItems: {
          orderBy: { ts: 'desc' },
          take: 10,
        },
      },
    });

    if (!session) {
      return NextResponse.json(
        { error: 'Session not found' },
        { status: 404 }
      );
    }

    const currentStep = session.agendaSteps[0] || null;

    // Generate suggestions using AI
    const suggestions = await generateSuggestions({
      title: session.title,
      currentStep: currentStep
        ? {
            phaseName: currentStep.phaseName,
            stepTitle: currentStep.stepTitle,
            plannedDurationMinutes: currentStep.plannedDurationMinutes,
          }
        : undefined,
      recentTimelineItems: session.timelineItems.map(item => ({
        itemType: item.itemType,
        contentMarkdown: item.contentMarkdown,
        ts: item.ts,
      })),
    });

    // Log the AI suggestion as a system timeline item
    await prisma.liveSessionTimelineItem.create({
      data: {
        sessionId: id,
        itemType: 'system',
        contentMarkdown: `AI Suggestions:\n**Next Questions:**\n${suggestions.nextQuestions.map(q => `- ${q}`).join('\n')}\n\n**Closing Statements:**\n${suggestions.closingStatements.map(s => `- ${s}`).join('\n')}`,
        metaJson: suggestions as unknown as Prisma.InputJsonValue,
      },
    });

    return NextResponse.json(suggestions);
  } catch (error: any) {
    console.error('Error generating AI suggestions:', error);

    // Check if it's an API key issue
    if (error.message?.includes('ANTHROPIC_API_KEY')) {
      return NextResponse.json(
        { error: 'Anthropic API key not configured. Please set ANTHROPIC_API_KEY environment variable.' },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to generate AI suggestions', details: error.message },
      { status: 500 }
    );
  }
}
