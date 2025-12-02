import request from 'supertest';
import { app, startServer, stopServer } from '../server';
import { prisma } from '../config/database';
import { Role } from '@prisma/client';
import { generateAccessToken } from '../lib/jwt';

describe('Access control (images)', () => {
  beforeAll(async () => {
    await startServer();
  });

  afterAll(async () => {
    await prisma.image.deleteMany({});
    await prisma.user.deleteMany({});
    await stopServer();
  });

  it('allows owner to access private image and blocks others', async () => {
    const userA = await prisma.user.create({
      data: { email: `a_${Date.now()}@t.com`, passwordHash: 'x', role: Role.USER },
    });
    const userB = await prisma.user.create({
      data: { email: `b_${Date.now()}@t.com`, passwordHash: 'x', role: Role.USER },
    });

    const tokenA = generateAccessToken({ userId: userA.id, email: userA.email, role: userA.role });
    const tokenB = generateAccessToken({ userId: userB.id, email: userB.email, role: userB.role });

    const image = await prisma.image.create({
      data: {
        userId: userA.id,
        url: '/uploads/private/test.jpg',
        prompt: 'p',
        model: 'MIDJOURNEY',
        aspectRatio: '1:1',
        isPublic: false,
      },
    });

    const resOwner = await request(app).get(`/api/images/${image.id}`).set('Authorization', `Bearer ${tokenA}`);
    expect(resOwner.status).toBe(200);

    const resOther = await request(app).get(`/api/images/${image.id}`).set('Authorization', `Bearer ${tokenB}`);
    expect(resOther.status).toBe(403);
  });
});
