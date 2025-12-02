import { prisma } from '../config/database';

describe('PromptHistory service (schema-aligned smoke tests)', () => {
  beforeAll(async () => {
    await prisma.promptHistory.deleteMany({});
    await prisma.user.deleteMany({});
  });

  afterAll(async () => {
    await prisma.promptHistory.deleteMany({});
    await prisma.user.deleteMany({});
  });

  it('creates prompt history versions', async () => {
    const user = await prisma.user.create({
      data: { email: `ph_${Date.now()}@t.com`, passwordHash: 'x' },
    });

    const v1 = await prisma.promptHistory.create({
      data: {
        userId: user.id,
        promptGroupId: `grp_${Date.now()}`,
        version: 1,
        config: {},
        provider: 'midjourney',
        generatedPrompt: 'initial prompt',
      },
    });

    const v2 = await prisma.promptHistory.create({
      data: {
        userId: user.id,
        promptGroupId: v1.promptGroupId,
        version: 2,
        config: {},
        provider: 'midjourney',
        generatedPrompt: 'improved prompt',
      },
    });

    expect(v1.promptGroupId).toBe(v2.promptGroupId);
    expect(v2.version).toBe(2);
  });
});
