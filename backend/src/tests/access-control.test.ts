import request from 'supertest';
import app from '../app';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const prisma = new PrismaClient();

// ============================================
// ACCESS CONTROL TESTS
// ============================================

describe('Access Control Tests', () => {
  let userAToken: string;
  let userBToken: string;
  let userAId: string;
  let userBId: string;
  let userAImageId: string;
  let userATemplateId: string;

  beforeAll(async () => {
    // Clean up test data
    await prisma.image.deleteMany({ where: { user: { email: { contains: 'test-access' } } } });
    await prisma.template.deleteMany({ where: { user: { email: { contains: 'test-access' } } } });
    await prisma.user.deleteMany({ where: { email: { contains: 'test-access' } } });

    // Create test users
    const passwordHash = await bcrypt.hash('testpassword123', 10);
    
    const userA = await prisma.user.create({
      data: {
        email: 'test-access-user-a@example.com',
        passwordHash,
        username: 'testUserA',
      },
    });
    userAId = userA.id;

    const userB = await prisma.user.create({
      data: {
        email: 'test-access-user-b@example.com',
        passwordHash,
        username: 'testUserB',
      },
    });
    userBId = userB.id;

    // Generate tokens
    const jwtSecret = process.env.JWT_SECRET || 'test-secret';
    userAToken = jwt.sign({ userId: userAId }, jwtSecret, { expiresIn: '1h' });
    userBToken = jwt.sign({ userId: userBId }, jwtSecret, { expiresIn: '1h' });

    // Create test images
    const imageA = await prisma.image.create({
      data: {
        userId: userAId,
        url: 'https://example.com/test-image-a.jpg',
        prompt: 'Test prompt A',
        model: 'flux',
        aspectRatio: '16:9',
        isPublic: false,
      },
    });
    userAImageId = imageA.id;

    // Create test image for user B (for testing isolation)
    await prisma.image.create({
      data: {
        userId: userBId,
        url: 'https://example.com/test-image-b.jpg',
        prompt: 'Test prompt B',
        model: 'flux',
        aspectRatio: '16:9',
        isPublic: false,
      },
    });

    // Create test template
    const templateA = await prisma.template.create({
      data: {
        userId: userAId,
        name: 'Test Template A',
        category: 'test',
        config: { provider: 'flux' },
        provider: 'flux',
        isPublic: false,
      },
    });
    userATemplateId = templateA.id;
  });

  afterAll(async () => {
    // Clean up
    await prisma.image.deleteMany({ where: { user: { email: { contains: 'test-access' } } } });
    await prisma.template.deleteMany({ where: { user: { email: { contains: 'test-access' } } } });
    await prisma.user.deleteMany({ where: { email: { contains: 'test-access' } } });
    await prisma.$disconnect();
  });

  // ============================================
  // IMAGE ACCESS TESTS
  // ============================================

  describe('Image Access Control', () => {
    it('should allow owner to view their private image', async () => {
      const res = await request(app)
        .get(`/api/images/${userAImageId}`)
        .set('Authorization', `Bearer ${userAToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.id).toBe(userAImageId);
    });

    it('should deny non-owner access to private image', async () => {
      const res = await request(app)
        .get(`/api/images/${userAImageId}`)
        .set('Authorization', `Bearer ${userBToken}`);

      expect(res.status).toBe(403);
      expect(res.body.error).toBeDefined();
    });

    it('should allow owner to delete their image', async () => {
      // Create a temp image to delete
      const tempImage = await prisma.image.create({
        data: {
          userId: userAId,
          url: 'https://example.com/temp.jpg',
          prompt: 'Temp',
          model: 'flux',
          aspectRatio: '16:9',
        },
      });

      const res = await request(app)
        .delete(`/api/images/${tempImage.id}`)
        .set('Authorization', `Bearer ${userAToken}`);

      expect(res.status).toBe(200);
    });

    it('should deny non-owner from deleting image', async () => {
      const res = await request(app)
        .delete(`/api/images/${userAImageId}`)
        .set('Authorization', `Bearer ${userBToken}`);

      expect(res.status).toBe(403);
    });

    it('should allow owner to update their image', async () => {
      const res = await request(app)
        .patch(`/api/images/${userAImageId}`)
        .set('Authorization', `Bearer ${userAToken}`)
        .send({ isPublic: true });

      expect(res.status).toBe(200);
    });

    it('should deny non-owner from updating image', async () => {
      const res = await request(app)
        .patch(`/api/images/${userAImageId}`)
        .set('Authorization', `Bearer ${userBToken}`)
        .send({ isPublic: false });

      expect(res.status).toBe(403);
    });

    it('should allow access to public images', async () => {
      // Make image public first
      await prisma.image.update({
        where: { id: userAImageId },
        data: { isPublic: true },
      });

      const res = await request(app)
        .get(`/api/images/${userAImageId}`)
        .set('Authorization', `Bearer ${userBToken}`);

      expect(res.status).toBe(200);

      // Reset to private
      await prisma.image.update({
        where: { id: userAImageId },
        data: { isPublic: false },
      });
    });
  });

  // ============================================
  // TEMPLATE ACCESS TESTS
  // ============================================

  describe('Template Access Control', () => {
    it('should allow owner to view their private template', async () => {
      const res = await request(app)
        .get(`/api/templates/${userATemplateId}`)
        .set('Authorization', `Bearer ${userAToken}`);

      expect(res.status).toBe(200);
    });

    it('should deny non-owner access to private template', async () => {
      const res = await request(app)
        .get(`/api/templates/${userATemplateId}`)
        .set('Authorization', `Bearer ${userBToken}`);

      expect(res.status).toBe(403);
    });

    it('should allow owner to delete their template', async () => {
      const tempTemplate = await prisma.template.create({
        data: {
          userId: userAId,
          name: 'Temp Template',
          category: 'test',
          config: {},
          provider: 'flux',
        },
      });

      const res = await request(app)
        .delete(`/api/templates/${tempTemplate.id}`)
        .set('Authorization', `Bearer ${userAToken}`);

      expect(res.status).toBe(200);
    });

    it('should deny non-owner from deleting template', async () => {
      const res = await request(app)
        .delete(`/api/templates/${userATemplateId}`)
        .set('Authorization', `Bearer ${userBToken}`);

      expect(res.status).toBe(403);
    });

    it('should allow owner to update their template', async () => {
      const res = await request(app)
        .put(`/api/templates/${userATemplateId}`)
        .set('Authorization', `Bearer ${userAToken}`)
        .send({ name: 'Updated Template A' });

      expect(res.status).toBe(200);
    });

    it('should deny non-owner from updating template', async () => {
      const res = await request(app)
        .put(`/api/templates/${userATemplateId}`)
        .set('Authorization', `Bearer ${userBToken}`)
        .send({ name: 'Hacked Template' });

      expect(res.status).toBe(403);
    });
  });

  // ============================================
  // HISTORY ACCESS TESTS
  // ============================================

  describe('Prompt History Access Control', () => {
    let userAHistoryId: string;

    beforeAll(async () => {
      const history = await prisma.promptHistory.create({
        data: {
          userId: userAId,
          config: { test: true },
          provider: 'flux',
          generatedPrompt: 'Test prompt',
        },
      });
      userAHistoryId = history.id;
    });

    it('should only return user own history', async () => {
      const res = await request(app)
        .get('/api/history')
        .set('Authorization', `Bearer ${userAToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.every((h: any) => h.userId === userAId)).toBe(true);
    });

    it('should allow owner to delete their history', async () => {
      const tempHistory = await prisma.promptHistory.create({
        data: {
          userId: userAId,
          config: {},
          provider: 'flux',
          generatedPrompt: 'Temp',
        },
      });

      const res = await request(app)
        .delete(`/api/history/${tempHistory.id}`)
        .set('Authorization', `Bearer ${userAToken}`);

      expect(res.status).toBe(200);
    });

    it('should deny non-owner from deleting history', async () => {
      const res = await request(app)
        .delete(`/api/history/${userAHistoryId}`)
        .set('Authorization', `Bearer ${userBToken}`);

      expect(res.status).toBe(403);
    });
  });

  // ============================================
  // UNAUTHORIZED ACCESS TESTS
  // ============================================

  describe('Unauthorized Access', () => {
    it('should reject requests without token', async () => {
      const res = await request(app)
        .get('/api/images');

      expect(res.status).toBe(401);
    });

    it('should reject requests with invalid token', async () => {
      const res = await request(app)
        .get('/api/images')
        .set('Authorization', 'Bearer invalid-token');

      expect(res.status).toBe(401);
    });

    it('should reject requests with expired token', async () => {
      const expiredToken = jwt.sign(
        { userId: userAId },
        process.env.JWT_SECRET || 'test-secret',
        { expiresIn: '-1h' }
      );

      const res = await request(app)
        .get('/api/images')
        .set('Authorization', `Bearer ${expiredToken}`);

      expect(res.status).toBe(401);
    });
  });
});
