import { promptBuilderService } from '../services/promptBuilder.service';
import { prisma, setupTests, teardownTests, createTestUser } from './setup';

describe('Template service', () => {
  beforeAll(async () => {
    await setupTests();
  });

  afterAll(async () => {
    await teardownTests();
  });

  const baseConfig = {
    scene: { type: 'city', setting: 'rainy street' },
    camera: { angle: 'eye level', lens: '35mm' },
    lighting: { type: 'neon' },
    style: { mood: 'cyberpunk' },
  };

  it('creates, reads, updates and deletes a template for its owner', async () => {
    const user = await createTestUser('template-owner@test.com');

    // Create
    const created = await promptBuilderService.saveTemplate({
      userId: user.id,
      name: 'Night City',
      description: 'Neon street',
      category: 'sci-fi',
      config: baseConfig,
      provider: 'MIDJOURNEY',
      tags: ['cyberpunk'],
      isPublic: true,
    });

    expect(created.name).toBe('Night City');
    expect(created.isPublic).toBe(true);

    // Read
    const fetched = await promptBuilderService.getTemplate(created.id, user.id);
    expect(fetched.id).toBe(created.id);
    expect(fetched.category).toBe('sci-fi');

    // Update
    const updated = await promptBuilderService.updateTemplate(created.id, user.id, {
      name: 'Night City v2',
      isPublic: false,
    });
    expect(updated.name).toBe('Night City v2');
    expect(updated.isPublic).toBe(false);

    // Delete
    const delResult = await promptBuilderService.deleteTemplate(created.id, user.id);
    expect(delResult.success).toBe(true);

    const dbTemplate = await prisma.template.findUnique({ where: { id: created.id } });
    expect(dbTemplate).toBeNull();
  });

  it('denies update/delete by non-owner', async () => {
    const owner = await createTestUser('owner@test.com');
    const other = await createTestUser('other@test.com');

    const created = await promptBuilderService.saveTemplate({
      userId: owner.id,
      name: 'Private Template',
      category: 'portrait',
      config: baseConfig,
      provider: 'FLUX',
    });

    await expect(
      promptBuilderService.updateTemplate(created.id, other.id, { name: 'Hacked' })
    ).rejects.toThrow('Access denied');

    await expect(promptBuilderService.deleteTemplate(created.id, other.id)).rejects.toThrow('Access denied');
  });
});
