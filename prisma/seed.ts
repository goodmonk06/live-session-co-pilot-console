import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Clear existing data
  await prisma.liveSessionTimelineItem.deleteMany();
  await prisma.liveSessionAgendaStep.deleteMany();
  await prisma.liveSession.deleteMany();

  // Create a demo session
  const now = new Date();
  const sessionStart = new Date(now.getTime() + 60 * 60 * 1000); // 1 hour from now
  const sessionEnd = new Date(sessionStart.getTime() + 2 * 60 * 60 * 1000); // 2 hours duration

  const demoSession = await prisma.liveSession.create({
    data: {
      externalRef: 'ritual-workshop-001',
      title: 'Product Discovery Workshop',
      facilitatorName: 'Alex Chen',
      startPlannedAt: sessionStart,
      endPlannedAt: sessionEnd,
      agendaSteps: {
        create: [
          {
            sourcePlaybookId: 'product-discovery-playbook-v1',
            phaseName: 'Opening',
            stepTitle: 'Welcome and Introductions',
            plannedStartOffsetMinutes: 0,
            plannedDurationMinutes: 10,
            status: 'upcoming',
          },
          {
            sourcePlaybookId: 'product-discovery-playbook-v1',
            phaseName: 'Opening',
            stepTitle: 'Session Goals Overview',
            plannedStartOffsetMinutes: 10,
            plannedDurationMinutes: 5,
            status: 'upcoming',
          },
          {
            sourcePlaybookId: 'product-discovery-playbook-v1',
            phaseName: 'Discovery',
            stepTitle: 'User Problem Identification',
            plannedStartOffsetMinutes: 15,
            plannedDurationMinutes: 20,
            status: 'upcoming',
          },
          {
            sourcePlaybookId: 'product-discovery-playbook-v1',
            phaseName: 'Discovery',
            stepTitle: 'Current Solutions Analysis',
            plannedStartOffsetMinutes: 35,
            plannedDurationMinutes: 20,
            status: 'upcoming',
          },
          {
            sourcePlaybookId: 'product-discovery-playbook-v1',
            phaseName: 'Ideation',
            stepTitle: 'Brainstorming Session',
            plannedStartOffsetMinutes: 55,
            plannedDurationMinutes: 25,
            status: 'upcoming',
          },
          {
            sourcePlaybookId: 'product-discovery-playbook-v1',
            phaseName: 'Ideation',
            stepTitle: 'Idea Clustering and Voting',
            plannedStartOffsetMinutes: 80,
            plannedDurationMinutes: 15,
            status: 'upcoming',
          },
          {
            sourcePlaybookId: 'product-discovery-playbook-v1',
            phaseName: 'Closing',
            stepTitle: 'Action Items and Next Steps',
            plannedStartOffsetMinutes: 95,
            plannedDurationMinutes: 15,
            status: 'upcoming',
          },
          {
            sourcePlaybookId: 'product-discovery-playbook-v1',
            phaseName: 'Closing',
            stepTitle: 'Feedback and Wrap-up',
            plannedStartOffsetMinutes: 110,
            plannedDurationMinutes: 10,
            status: 'upcoming',
          },
        ],
      },
      timelineItems: {
        create: [
          {
            itemType: 'system',
            contentMarkdown: 'Session created with Product Discovery Playbook agenda',
            ts: now,
          },
          {
            itemType: 'note',
            contentMarkdown:
              'Pre-session setup: Ensure whiteboard tools are ready and all participants have access',
            ts: new Date(now.getTime() + 1000),
          },
        ],
      },
    },
    include: {
      agendaSteps: true,
      timelineItems: true,
    },
  });

  console.log('✅ Created demo session:', demoSession.title);
  console.log(`   - ID: ${demoSession.id}`);
  console.log(`   - Agenda steps: ${demoSession.agendaSteps.length}`);
  console.log(`   - Timeline items: ${demoSession.timelineItems.length}`);

  // Create a past session for history
  const pastSessionStart = new Date(now.getTime() - 24 * 60 * 60 * 1000); // Yesterday
  const pastSessionEnd = new Date(pastSessionStart.getTime() + 90 * 60 * 1000); // 90 minutes

  const pastSession = await prisma.liveSession.create({
    data: {
      externalRef: 'team-retrospective-042',
      title: 'Q4 Team Retrospective',
      facilitatorName: 'Morgan Lee',
      startPlannedAt: pastSessionStart,
      endPlannedAt: pastSessionEnd,
      agendaSteps: {
        create: [
          {
            phaseName: 'Opening',
            stepTitle: 'Check-in Round',
            plannedStartOffsetMinutes: 0,
            plannedDurationMinutes: 15,
            status: 'completed',
          },
          {
            phaseName: 'Reflection',
            stepTitle: 'What Went Well',
            plannedStartOffsetMinutes: 15,
            plannedDurationMinutes: 20,
            status: 'completed',
          },
          {
            phaseName: 'Reflection',
            stepTitle: 'What Could Be Improved',
            plannedStartOffsetMinutes: 35,
            plannedDurationMinutes: 20,
            status: 'completed',
          },
          {
            phaseName: 'Action',
            stepTitle: 'Action Items Planning',
            plannedStartOffsetMinutes: 55,
            plannedDurationMinutes: 25,
            status: 'completed',
          },
          {
            phaseName: 'Closing',
            stepTitle: 'Closing Thoughts',
            plannedStartOffsetMinutes: 80,
            plannedDurationMinutes: 10,
            status: 'completed',
          },
        ],
      },
      timelineItems: {
        create: [
          {
            itemType: 'highlight',
            contentMarkdown: 'Team collaboration improved significantly this quarter',
            ts: new Date(pastSessionStart.getTime() + 20 * 60 * 1000),
          },
          {
            itemType: 'question',
            contentMarkdown: 'How can we better handle scope changes mid-sprint?',
            ts: new Date(pastSessionStart.getTime() + 40 * 60 * 1000),
          },
          {
            itemType: 'note',
            contentMarkdown:
              'Action: Schedule bi-weekly technical architecture reviews',
            ts: new Date(pastSessionStart.getTime() + 60 * 60 * 1000),
          },
          {
            itemType: 'highlight',
            contentMarkdown: 'Deployment automation reduced release time by 50%',
            ts: new Date(pastSessionStart.getTime() + 65 * 60 * 1000),
          },
        ],
      },
    },
  });

  console.log('✅ Created past session:', pastSession.title);

  console.log('\n🎉 Seeding completed!');
  console.log('\n📋 Demo sessions created:');
  console.log(`   1. "${demoSession.title}" - Upcoming session`);
  console.log(`   2. "${pastSession.title}" - Completed session`);
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
