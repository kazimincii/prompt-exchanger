import { prisma } from '../config/database';

describe('Image service (schema-aligned smoke tests)', () => {
  beforeAll(async () => {
    await prisma.image.deleteMany({});
    await prisma.user.deleteMany({});
  });

  afterAll(async () => {
    await prisma.image.deleteMany({});
    await prisma.user.deleteMany({});
  });

  it('creates and updates image metadata', async () => {
    const user = await prisma.user.create({
      data: { email: `img_${Date.now()}@t.com`, passwordHash: 'x' },
    });

    const image = await prisma.image.create({
      data: {
        userId: user.id,
        url: '/uploads/test.jpg',
        prompt: 'test',
        model: 'MIDJOURNEY',
        aspectRatio: '1:1',
        width: 512,
        height: 512,
        isPublic: false,
      },
    });
    expect(image.id).toBeTruthy();

    const updated = await prisma.image.update({
      where: { id: image.id },
      data: { isPublic: true, likes: { increment: 1 } },
    });
    expect(updated.isPublic).toBe(true);
    expect(updated.likes).toBe(1);
  });
});
