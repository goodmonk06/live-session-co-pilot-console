import Anthropic from '@anthropic-ai/sdk';

let anthropicClient: Anthropic | null = null;

export function getAnthropicClient(): Anthropic {
  if (!anthropicClient) {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      throw new Error('ANTHROPIC_API_KEY environment variable is not set');
    }
    anthropicClient = new Anthropic({ apiKey });
  }
  return anthropicClient;
}

export interface AISuggestions {
  nextQuestions: string[];
  closingStatements: string[];
  reasoning?: string;
}

export async function generateSuggestions(
  sessionContext: {
    title: string;
    currentStep?: {
      phaseName: string;
      stepTitle: string;
      plannedDurationMinutes: number;
    };
    recentTimelineItems: Array<{
      itemType: string;
      contentMarkdown: string;
      ts: Date;
    }>;
  }
): Promise<AISuggestions> {
  const client = getAnthropicClient();

  const timelineContext = sessionContext.recentTimelineItems
    .slice(0, 10) // Last 10 items
    .map(item => `[${item.itemType}] ${item.contentMarkdown}`)
    .join('\n');

  const currentStepContext = sessionContext.currentStep
    ? `Current Phase: ${sessionContext.currentStep.phaseName}
Current Step: ${sessionContext.currentStep.stepTitle}
Duration: ${sessionContext.currentStep.plannedDurationMinutes} minutes`
    : 'No active step';

  const prompt = `You are an AI co-pilot assisting a facilitator during a live session.

Session: ${sessionContext.title}

${currentStepContext}

Recent Timeline Items:
${timelineContext || '(No recent items)'}

Based on the current context, please suggest:
1. 2-3 next questions the facilitator could ask to engage participants or deepen the discussion
2. 1-2 possible closing statements to transition or conclude this phase

Respond in JSON format:
{
  "nextQuestions": ["question 1", "question 2", "question 3"],
  "closingStatements": ["statement 1", "statement 2"],
  "reasoning": "brief explanation of your suggestions"
}`;

  const response = await client.messages.create({
    model: 'claude-3-5-sonnet-20241022',
    max_tokens: 1024,
    messages: [
      {
        role: 'user',
        content: prompt,
      },
    ],
  });

  const content = response.content[0];
  if (content.type !== 'text') {
    throw new Error('Unexpected response type from Claude');
  }

  // Parse the JSON response
  const jsonMatch = content.text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error('Could not parse JSON from Claude response');
  }

  const suggestions = JSON.parse(jsonMatch[0]) as AISuggestions;
  return suggestions;
}
