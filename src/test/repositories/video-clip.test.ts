/**
 * @fileoverview VideoClipRepository Tests
 * Task 1.4: Repository Interfaces and Implementations
 *
 * Tests for the VideoClipRepository using a test database.
 * Note: The database stores 'filePath' but domain type uses 'url'.
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { PrismaClient } from '@/generated/prisma/client';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import { PrismaVideoClipRepository } from '@/repositories/video-clip';
import { PrismaTenantRepository } from '@/repositories/tenant';
import type { VideoClipRepository, TenantRepository } from '@/repositories/interfaces';
import fs from 'fs';
import path from 'path';

// Use a unique file-based database for this test file
const TEST_DB_PATH = path.join(process.cwd(), 'test-video-clip-repo.db');

// Create a test-specific Prisma client
const createTestPrisma = () => {
  const adapter = new PrismaBetterSqlite3({ url: `file:${TEST_DB_PATH}` });
  return new PrismaClient({ adapter });
};

describe('VideoClipRepository', () => {
  let prisma: PrismaClient;
  let repository: VideoClipRepository;
  let tenantRepository: TenantRepository;
  let testTenantId: string;

  beforeAll(async () => {
    // Clean up any existing test database
    if (fs.existsSync(TEST_DB_PATH)) {
      fs.unlinkSync(TEST_DB_PATH);
    }

    prisma = createTestPrisma();

    // Create tables
    await prisma.$executeRaw`
      CREATE TABLE IF NOT EXISTS tenants (
        id TEXT PRIMARY KEY,
        slug TEXT UNIQUE NOT NULL,
        name TEXT NOT NULL,
        welcome_message TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `;
    await prisma.$executeRaw`
      CREATE TABLE IF NOT EXISTS video_clips (
        id TEXT PRIMARY KEY,
        tenant_id TEXT NOT NULL,
        trigger_key TEXT NOT NULL,
        display_name TEXT,
        file_path TEXT NOT NULL,
        duration_ms INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE,
        UNIQUE(tenant_id, trigger_key)
      )
    `;

    tenantRepository = new PrismaTenantRepository(prisma);
    repository = new PrismaVideoClipRepository(prisma);
  });

  beforeEach(async () => {
    // Clean up data between tests (clips first due to FK)
    await prisma.$executeRaw`DELETE FROM video_clips`;
    await prisma.$executeRaw`DELETE FROM tenants`;

    // Create a test tenant for video clips
    const tenant = await tenantRepository.create({
      slug: 'test-tenant',
      name: 'Test Tenant',
    });
    testTenantId = tenant.id;
  });

  afterAll(async () => {
    await prisma.$disconnect();
    // Clean up test database file
    if (fs.existsSync(TEST_DB_PATH)) {
      fs.unlinkSync(TEST_DB_PATH);
    }
  });

  describe('findByTenantId', () => {
    it('returns all clips for tenant', async () => {
      // Arrange: Create multiple clips
      await repository.create({
        tenantId: testTenantId,
        triggerKey: 'welcome',
        displayName: 'Welcome Video',
        filePath: '/videos/welcome.mp4',
        durationMs: 5000,
      });
      await repository.create({
        tenantId: testTenantId,
        triggerKey: 'goodbye',
        displayName: 'Goodbye Video',
        filePath: '/videos/goodbye.mp4',
        durationMs: 3000,
      });

      // Act
      const clips = await repository.findByTenantId(testTenantId);

      // Assert
      expect(clips).toHaveLength(2);
      expect(clips.map(c => c.triggerKey)).toContain('welcome');
      expect(clips.map(c => c.triggerKey)).toContain('goodbye');
      // Verify that filePath is mapped to url in domain type
      expect(clips[0].url).toBeDefined();
    });

    it('returns empty array for tenant with no clips', async () => {
      // Arrange: Create another tenant with no clips
      const otherTenant = await tenantRepository.create({
        slug: 'empty-tenant',
        name: 'Empty Tenant',
      });

      // Act
      const clips = await repository.findByTenantId(otherTenant.id);

      // Assert
      expect(clips).toEqual([]);
    });
  });

  describe('findByTriggerKey', () => {
    it('returns clip for valid trigger', async () => {
      // Arrange
      const created = await repository.create({
        tenantId: testTenantId,
        triggerKey: 'intro',
        displayName: 'Introduction',
        filePath: '/videos/intro.mp4',
        durationMs: 10000,
      });

      // Act
      const found = await repository.findByTriggerKey(testTenantId, 'intro');

      // Assert
      expect(found).not.toBeNull();
      expect(found?.id).toBe(created.id);
      expect(found?.triggerKey).toBe('intro');
      expect(found?.displayName).toBe('Introduction');
      expect(found?.url).toBe('/videos/intro.mp4');
      expect(found?.durationMs).toBe(10000);
    });

    it('returns null for invalid trigger', async () => {
      // Act
      const found = await repository.findByTriggerKey(testTenantId, 'non-existent');

      // Assert
      expect(found).toBeNull();
    });

    it('returns null when trigger exists for different tenant', async () => {
      // Arrange: Create clip for test tenant
      await repository.create({
        tenantId: testTenantId,
        triggerKey: 'exclusive',
        filePath: '/videos/exclusive.mp4',
      });

      // Create another tenant
      const otherTenant = await tenantRepository.create({
        slug: 'other-tenant',
        name: 'Other Tenant',
      });

      // Act: Try to find by trigger key for different tenant
      const found = await repository.findByTriggerKey(otherTenant.id, 'exclusive');

      // Assert
      expect(found).toBeNull();
    });
  });

  describe('create', () => {
    it('creates a new clip', async () => {
      // Act
      const clip = await repository.create({
        tenantId: testTenantId,
        triggerKey: 'new-clip',
        displayName: 'New Clip',
        filePath: '/videos/new.mp4',
        durationMs: 7500,
      });

      // Assert
      expect(clip.id).toBeDefined();
      expect(clip.triggerKey).toBe('new-clip');
      expect(clip.displayName).toBe('New Clip');
      expect(clip.url).toBe('/videos/new.mp4'); // filePath mapped to url
      expect(clip.durationMs).toBe(7500);
    });

    it('creates clip without optional fields', async () => {
      // Act
      const clip = await repository.create({
        tenantId: testTenantId,
        triggerKey: 'minimal',
        filePath: '/videos/minimal.mp4',
      });

      // Assert
      expect(clip.id).toBeDefined();
      expect(clip.triggerKey).toBe('minimal');
      expect(clip.displayName).toBeUndefined();
      expect(clip.url).toBe('/videos/minimal.mp4');
      expect(clip.durationMs).toBeUndefined();
    });
  });

  describe('update', () => {
    it('updates an existing clip', async () => {
      // Arrange
      const created = await repository.create({
        tenantId: testTenantId,
        triggerKey: 'update-me',
        displayName: 'Original',
        filePath: '/videos/original.mp4',
      });

      // Act
      const updated = await repository.update(created.id, {
        displayName: 'Updated',
        filePath: '/videos/updated.mp4',
        durationMs: 12000,
      });

      // Assert
      expect(updated.id).toBe(created.id);
      expect(updated.triggerKey).toBe('update-me'); // unchanged
      expect(updated.displayName).toBe('Updated');
      expect(updated.url).toBe('/videos/updated.mp4');
      expect(updated.durationMs).toBe(12000);
    });

    it('updates only provided fields', async () => {
      // Arrange
      const created = await repository.create({
        tenantId: testTenantId,
        triggerKey: 'partial-update',
        displayName: 'Original Name',
        filePath: '/videos/original.mp4',
        durationMs: 5000,
      });

      // Act: Update only displayName
      const updated = await repository.update(created.id, {
        displayName: 'New Name',
      });

      // Assert: Other fields should remain unchanged
      expect(updated.displayName).toBe('New Name');
      expect(updated.url).toBe('/videos/original.mp4');
      expect(updated.durationMs).toBe(5000);
    });
  });

  describe('delete', () => {
    it('removes a clip', async () => {
      // Arrange
      const created = await repository.create({
        tenantId: testTenantId,
        triggerKey: 'delete-me',
        filePath: '/videos/delete.mp4',
      });

      // Act
      await repository.delete(created.id);

      // Assert
      const found = await repository.findByTriggerKey(testTenantId, 'delete-me');
      expect(found).toBeNull();
    });
  });
});
