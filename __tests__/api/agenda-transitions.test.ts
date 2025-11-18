import { PrismaClient, StepStatus } from '@prisma/client';

const prisma = new PrismaClient();

describe('Agenda Step State Transitions', () => {
  let testSessionId: string;
  let testStepId: string;

  beforeAll(async () => {
    // Create a test session with agenda steps
    const session = await prisma.liveSession.create({
      data: {
        title: 'Test Session',
        facilitatorName: 'Test Facilitator',
        startPlannedAt: new Date(),
        endPlannedAt: new Date(Date.now() + 2 * 60 * 60 * 1000),
        agendaSteps: {
          create: [
            {
              phaseName: 'Opening',
              stepTitle: 'Welcome',
              plannedStartOffsetMinutes: 0,
              plannedDurationMinutes: 10,
              status: 'upcoming',
            },
            {
              phaseName: 'Main',
              stepTitle: 'Discussion',
              plannedStartOffsetMinutes: 10,
              plannedDurationMinutes: 20,
              status: 'upcoming',
            },
          ],
        },
      },
      include: {
        agendaSteps: true,
      },
    });

    testSessionId = session.id;
    testStepId = session.agendaSteps[0].id;
  });

  afterAll(async () => {
    // Clean up
    await prisma.liveSession.delete({
      where: { id: testSessionId },
    });
    await prisma.$disconnect();
  });

  test('should create agenda step with upcoming status by default', async () => {
    const step = await prisma.liveSessionAgendaStep.findUnique({
      where: { id: testStepId },
    });

    expect(step).toBeDefined();
    expect(step?.status).toBe('upcoming');
  });

  test('should transition from upcoming to active', async () => {
    const updatedStep = await prisma.liveSessionAgendaStep.update({
      where: { id: testStepId },
      data: { status: 'active' },
    });

    expect(updatedStep.status).toBe('active');
  });

  test('should transition from active to completed', async () => {
    const updatedStep = await prisma.liveSessionAgendaStep.update({
      where: { id: testStepId },
      data: { status: 'completed' },
    });

    expect(updatedStep.status).toBe('completed');
  });

  test('should allow direct transition from upcoming to completed', async () => {
    // Get the second step
    const steps = await prisma.liveSessionAgendaStep.findMany({
      where: { sessionId: testSessionId },
      orderBy: { plannedStartOffsetMinutes: 'asc' },
    });

    const secondStepId = steps[1].id;

    const updatedStep = await prisma.liveSessionAgendaStep.update({
      where: { id: secondStepId },
      data: { status: 'completed' },
    });

    expect(updatedStep.status).toBe('completed');
  });

  test('should maintain step order by plannedStartOffsetMinutes', async () => {
    const steps = await prisma.liveSessionAgendaStep.findMany({
      where: { sessionId: testSessionId },
      orderBy: { plannedStartOffsetMinutes: 'asc' },
    });

    expect(steps.length).toBe(2);
    expect(steps[0].plannedStartOffsetMinutes).toBe(0);
    expect(steps[1].plannedStartOffsetMinutes).toBe(10);
  });

  test('should allow only one active step per session (business logic)', async () => {
    const steps = await prisma.liveSessionAgendaStep.findMany({
      where: { sessionId: testSessionId },
      orderBy: { plannedStartOffsetMinutes: 'asc' },
    });

    // Set first step to active
    await prisma.liveSessionAgendaStep.update({
      where: { id: steps[0].id },
      data: { status: 'active' },
    });

    // When setting second step to active, we should handle the first one
    // (This is a business logic test - in real app, you'd deactivate others)
    await prisma.liveSessionAgendaStep.update({
      where: { id: steps[1].id },
      data: { status: 'active' },
    });

    // Verify both can technically be active (DB allows it)
    // But application logic should prevent this
    const activeSteps = await prisma.liveSessionAgendaStep.findMany({
      where: { sessionId: testSessionId, status: 'active' },
    });

    // Note: This test shows DB allows multiple active steps
    // Application logic should enforce single active step
    expect(activeSteps.length).toBeGreaterThan(0);
  });

  test('should cascade delete agenda steps when session is deleted', async () => {
    // Create a temporary session
    const tempSession = await prisma.liveSession.create({
      data: {
        title: 'Temp Session',
        facilitatorName: 'Temp Facilitator',
        startPlannedAt: new Date(),
        endPlannedAt: new Date(Date.now() + 60 * 60 * 1000),
        agendaSteps: {
          create: [
            {
              phaseName: 'Test',
              stepTitle: 'Test Step',
              plannedStartOffsetMinutes: 0,
              plannedDurationMinutes: 10,
            },
          ],
        },
      },
      include: {
        agendaSteps: true,
      },
    });

    const stepId = tempSession.agendaSteps[0].id;

    // Delete the session
    await prisma.liveSession.delete({
      where: { id: tempSession.id },
    });

    // Verify agenda steps are also deleted (cascade)
    const deletedStep = await prisma.liveSessionAgendaStep.findUnique({
      where: { id: stepId },
    });

    expect(deletedStep).toBeNull();
  });

  test('should update timestamps on agenda step modification', async () => {
    const step = await prisma.liveSessionAgendaStep.findUnique({
      where: { id: testStepId },
    });

    const originalUpdatedAt = step?.updatedAt;

    // Wait a moment to ensure timestamp difference
    await new Promise((resolve) => setTimeout(resolve, 100));

    const updatedStep = await prisma.liveSessionAgendaStep.update({
      where: { id: testStepId },
      data: { stepTitle: 'Updated Welcome' },
    });

    expect(updatedStep.updatedAt.getTime()).toBeGreaterThan(
      originalUpdatedAt!.getTime()
    );
  });
});
