/**
 * Database Schema Tests
 * Tests for AVA multi-tenant database schema using Prisma
 *
 * These tests verify:
 * - Tenant model exists with required fields
 * - VideoClip model exists with tenant relation
 * - TenantSettings model exists with tenant relation
 * - Cascade delete works for tenant
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { prisma } from '@/lib/prisma';

describe('AVA Database Schema', () => {
  beforeAll(async () => {
    // Connect to the database
    await prisma.$connect();
  });

  afterAll(async () => {
    // Disconnect from the database
    await prisma.$disconnect();
  });

  beforeEach(async () => {
    // Clean up test data before each test
    // Delete in correct order to respect foreign key constraints
    await prisma.videoClip.deleteMany({});
    await prisma.tenantSettings.deleteMany({});
    await prisma.tenant.deleteMany({});
  });

  describe('Tenant Model', () => {
    it('should create a tenant with required fields', async () => {
      const tenant = await prisma.tenant.create({
        data: {
          slug: 'test-store',
          name: 'Test Store',
        },
      });

      expect(tenant).toBeDefined();
      expect(tenant.id).toBeDefined();
      expect(tenant.slug).toBe('test-store');
      expect(tenant.name).toBe('Test Store');
      expect(tenant.welcomeMessage).toBeNull();
      expect(tenant.createdAt).toBeInstanceOf(Date);
      expect(tenant.updatedAt).toBeInstanceOf(Date);
    });

    it('should create a tenant with optional welcomeMessage', async () => {
      const tenant = await prisma.tenant.create({
        data: {
          slug: 'welcome-store',
          name: 'Welcome Store',
          welcomeMessage: 'Hello! Welcome to our store!',
        },
      });

      expect(tenant.welcomeMessage).toBe('Hello! Welcome to our store!');
    });

    it('should enforce unique slug constraint', async () => {
      await prisma.tenant.create({
        data: {
          slug: 'unique-store',
          name: 'First Store',
        },
      });

      await expect(
        prisma.tenant.create({
          data: {
            slug: 'unique-store',
            name: 'Second Store',
          },
        })
      ).rejects.toThrow();
    });

    it('should find tenant by slug', async () => {
      await prisma.tenant.create({
        data: {
          slug: 'findable-store',
          name: 'Findable Store',
        },
      });

      const found = await prisma.tenant.findUnique({
        where: { slug: 'findable-store' },
      });

      expect(found).toBeDefined();
      expect(found?.name).toBe('Findable Store');
    });
  });

  describe('VideoClip Model', () => {
    it('should create a video clip with tenant relation', async () => {
      const tenant = await prisma.tenant.create({
        data: {
          slug: 'clip-store',
          name: 'Clip Store',
        },
      });

      const clip = await prisma.videoClip.create({
        data: {
          tenantId: tenant.id,
          triggerKey: 'welcome',
          filePath: '/clips/welcome.mp4',
          displayName: 'Welcome Video',
          durationMs: 5000,
        },
      });

      expect(clip).toBeDefined();
      expect(clip.id).toBeDefined();
      expect(clip.tenantId).toBe(tenant.id);
      expect(clip.triggerKey).toBe('welcome');
      expect(clip.filePath).toBe('/clips/welcome.mp4');
      expect(clip.displayName).toBe('Welcome Video');
      expect(clip.durationMs).toBe(5000);
      expect(clip.createdAt).toBeInstanceOf(Date);
      expect(clip.updatedAt).toBeInstanceOf(Date);
    });

    it('should enforce unique constraint on tenant_id + trigger_key', async () => {
      const tenant = await prisma.tenant.create({
        data: {
          slug: 'unique-clip-store',
          name: 'Unique Clip Store',
        },
      });

      await prisma.videoClip.create({
        data: {
          tenantId: tenant.id,
          triggerKey: 'duplicate',
          filePath: '/clips/first.mp4',
        },
      });

      await expect(
        prisma.videoClip.create({
          data: {
            tenantId: tenant.id,
            triggerKey: 'duplicate',
            filePath: '/clips/second.mp4',
          },
        })
      ).rejects.toThrow();
    });

    it('should allow same trigger key for different tenants', async () => {
      const tenant1 = await prisma.tenant.create({
        data: { slug: 'store-1', name: 'Store 1' },
      });

      const tenant2 = await prisma.tenant.create({
        data: { slug: 'store-2', name: 'Store 2' },
      });

      const clip1 = await prisma.videoClip.create({
        data: {
          tenantId: tenant1.id,
          triggerKey: 'welcome',
          filePath: '/store1/welcome.mp4',
        },
      });

      const clip2 = await prisma.videoClip.create({
        data: {
          tenantId: tenant2.id,
          triggerKey: 'welcome',
          filePath: '/store2/welcome.mp4',
        },
      });

      expect(clip1.triggerKey).toBe('welcome');
      expect(clip2.triggerKey).toBe('welcome');
      expect(clip1.tenantId).not.toBe(clip2.tenantId);
    });

    it('should fetch video clips with tenant relation', async () => {
      const tenant = await prisma.tenant.create({
        data: {
          slug: 'related-store',
          name: 'Related Store',
          videoClips: {
            create: [
              { triggerKey: 'welcome', filePath: '/welcome.mp4' },
              { triggerKey: 'thinking', filePath: '/thinking.mp4' },
            ],
          },
        },
        include: { videoClips: true },
      });

      expect(tenant.videoClips).toHaveLength(2);
      expect(tenant.videoClips.map((c) => c.triggerKey)).toContain('welcome');
      expect(tenant.videoClips.map((c) => c.triggerKey)).toContain('thinking');
    });
  });

  describe('TenantSettings Model', () => {
    it('should create tenant settings with default values', async () => {
      const tenant = await prisma.tenant.create({
        data: {
          slug: 'settings-store',
          name: 'Settings Store',
        },
      });

      const settings = await prisma.tenantSettings.create({
        data: {
          tenantId: tenant.id,
        },
      });

      expect(settings).toBeDefined();
      expect(settings.id).toBeDefined();
      expect(settings.tenantId).toBe(tenant.id);
      expect(settings.aiProvider).toBe('OPENROUTER');
      expect(settings.aiModel).toBe('openai/gpt-4o');
      expect(settings.aiApiKey).toBeNull();
      expect(settings.ollamaBaseUrl).toBeNull();
      expect(settings.createdAt).toBeInstanceOf(Date);
      expect(settings.updatedAt).toBeInstanceOf(Date);
    });

    it('should create tenant settings with custom AI provider', async () => {
      const tenant = await prisma.tenant.create({
        data: {
          slug: 'ollama-store',
          name: 'Ollama Store',
        },
      });

      const settings = await prisma.tenantSettings.create({
        data: {
          tenantId: tenant.id,
          aiProvider: 'OLLAMA',
          aiModel: 'llama3',
          ollamaBaseUrl: 'http://localhost:11434',
        },
      });

      expect(settings.aiProvider).toBe('OLLAMA');
      expect(settings.aiModel).toBe('llama3');
      expect(settings.ollamaBaseUrl).toBe('http://localhost:11434');
    });

    it('should enforce unique constraint on tenant_id', async () => {
      const tenant = await prisma.tenant.create({
        data: {
          slug: 'unique-settings-store',
          name: 'Unique Settings Store',
        },
      });

      await prisma.tenantSettings.create({
        data: { tenantId: tenant.id },
      });

      await expect(
        prisma.tenantSettings.create({
          data: { tenantId: tenant.id },
        })
      ).rejects.toThrow();
    });

    it('should create settings as nested relation', async () => {
      const tenant = await prisma.tenant.create({
        data: {
          slug: 'nested-settings-store',
          name: 'Nested Settings Store',
          settings: {
            create: {
              aiProvider: 'OPENROUTER',
              aiModel: 'anthropic/claude-3-opus',
            },
          },
        },
        include: { settings: true },
      });

      expect(tenant.settings).toBeDefined();
      expect(tenant.settings?.aiModel).toBe('anthropic/claude-3-opus');
    });
  });

  describe('Cascade Delete', () => {
    it('should delete video clips when tenant is deleted', async () => {
      const tenant = await prisma.tenant.create({
        data: {
          slug: 'cascade-clip-store',
          name: 'Cascade Clip Store',
          videoClips: {
            create: [
              { triggerKey: 'welcome', filePath: '/welcome.mp4' },
              { triggerKey: 'goodbye', filePath: '/goodbye.mp4' },
            ],
          },
        },
      });

      // Verify clips exist
      const clipsBefore = await prisma.videoClip.findMany({
        where: { tenantId: tenant.id },
      });
      expect(clipsBefore).toHaveLength(2);

      // Delete tenant
      await prisma.tenant.delete({
        where: { id: tenant.id },
      });

      // Verify clips are deleted
      const clipsAfter = await prisma.videoClip.findMany({
        where: { tenantId: tenant.id },
      });
      expect(clipsAfter).toHaveLength(0);
    });

    it('should delete tenant settings when tenant is deleted', async () => {
      const tenant = await prisma.tenant.create({
        data: {
          slug: 'cascade-settings-store',
          name: 'Cascade Settings Store',
          settings: {
            create: {
              aiProvider: 'OPENROUTER',
            },
          },
        },
      });

      // Verify settings exist
      const settingsBefore = await prisma.tenantSettings.findUnique({
        where: { tenantId: tenant.id },
      });
      expect(settingsBefore).toBeDefined();

      // Delete tenant
      await prisma.tenant.delete({
        where: { id: tenant.id },
      });

      // Verify settings are deleted
      const settingsAfter = await prisma.tenantSettings.findUnique({
        where: { tenantId: tenant.id },
      });
      expect(settingsAfter).toBeNull();
    });

    it('should delete both clips and settings when tenant is deleted', async () => {
      const tenant = await prisma.tenant.create({
        data: {
          slug: 'cascade-all-store',
          name: 'Cascade All Store',
          videoClips: {
            create: [
              { triggerKey: 'welcome', filePath: '/welcome.mp4' },
            ],
          },
          settings: {
            create: {
              aiProvider: 'OLLAMA',
              ollamaBaseUrl: 'http://localhost:11434',
            },
          },
        },
      });

      // Delete tenant
      await prisma.tenant.delete({
        where: { id: tenant.id },
      });

      // Verify all related data is deleted
      const clips = await prisma.videoClip.findMany({
        where: { tenantId: tenant.id },
      });
      const settings = await prisma.tenantSettings.findUnique({
        where: { tenantId: tenant.id },
      });

      expect(clips).toHaveLength(0);
      expect(settings).toBeNull();
    });
  });
});
