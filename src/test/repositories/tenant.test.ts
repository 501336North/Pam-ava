/**
 * @fileoverview TenantRepository Tests
 * Task 1.4: Repository Interfaces and Implementations
 *
 * Tests for the TenantRepository using a test database.
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { PrismaClient } from '@/generated/prisma/client';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import { PrismaTenantRepository } from '@/repositories/tenant';
import type { TenantRepository } from '@/repositories/interfaces';
import fs from 'fs';
import path from 'path';

// Use a unique file-based database for this test file
const TEST_DB_PATH = path.join(process.cwd(), 'test-tenant-repo.db');

// Create a test-specific Prisma client
const createTestPrisma = () => {
  const adapter = new PrismaBetterSqlite3({ url: `file:${TEST_DB_PATH}` });
  return new PrismaClient({ adapter });
};

describe('TenantRepository', () => {
  let prisma: PrismaClient;
  let repository: TenantRepository;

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

    repository = new PrismaTenantRepository(prisma);
  });

  beforeEach(async () => {
    // Clean up data between tests
    await prisma.$executeRaw`DELETE FROM tenants`;
  });

  afterAll(async () => {
    await prisma.$disconnect();
    // Clean up test database file
    if (fs.existsSync(TEST_DB_PATH)) {
      fs.unlinkSync(TEST_DB_PATH);
    }
  });

  describe('findBySlug', () => {
    it('returns tenant for existing slug', async () => {
      // Arrange: Create a tenant
      const created = await repository.create({
        slug: 'test-store',
        name: 'Test Store',
        welcomeMessage: 'Welcome to our store!',
      });

      // Act
      const found = await repository.findBySlug('test-store');

      // Assert
      expect(found).not.toBeNull();
      expect(found?.id).toBe(created.id);
      expect(found?.slug).toBe('test-store');
      expect(found?.name).toBe('Test Store');
      expect(found?.welcomeMessage).toBe('Welcome to our store!');
    });

    it('returns null for non-existent slug', async () => {
      // Act
      const found = await repository.findBySlug('non-existent');

      // Assert
      expect(found).toBeNull();
    });
  });

  describe('findById', () => {
    it('returns tenant for existing id', async () => {
      // Arrange: Create a tenant
      const created = await repository.create({
        slug: 'test-store',
        name: 'Test Store',
      });

      // Act
      const found = await repository.findById(created.id);

      // Assert
      expect(found).not.toBeNull();
      expect(found?.id).toBe(created.id);
      expect(found?.slug).toBe('test-store');
      expect(found?.name).toBe('Test Store');
    });

    it('returns null for non-existent id', async () => {
      // Act
      const found = await repository.findById('non-existent-uuid');

      // Assert
      expect(found).toBeNull();
    });
  });

  describe('create', () => {
    it('creates a new tenant', async () => {
      // Act
      const tenant = await repository.create({
        slug: 'new-store',
        name: 'New Store',
        welcomeMessage: 'Hello!',
      });

      // Assert
      expect(tenant.id).toBeDefined();
      expect(tenant.slug).toBe('new-store');
      expect(tenant.name).toBe('New Store');
      expect(tenant.welcomeMessage).toBe('Hello!');
    });

    it('creates tenant without optional welcomeMessage', async () => {
      // Act
      const tenant = await repository.create({
        slug: 'minimal-store',
        name: 'Minimal Store',
      });

      // Assert
      expect(tenant.id).toBeDefined();
      expect(tenant.slug).toBe('minimal-store');
      expect(tenant.name).toBe('Minimal Store');
      expect(tenant.welcomeMessage).toBeUndefined();
    });
  });

  describe('update', () => {
    it('updates an existing tenant', async () => {
      // Arrange
      const created = await repository.create({
        slug: 'original-store',
        name: 'Original Store',
      });

      // Act
      const updated = await repository.update(created.id, {
        name: 'Updated Store',
        welcomeMessage: 'New welcome message',
      });

      // Assert
      expect(updated.id).toBe(created.id);
      expect(updated.slug).toBe('original-store'); // slug unchanged
      expect(updated.name).toBe('Updated Store');
      expect(updated.welcomeMessage).toBe('New welcome message');
    });

    it('updates only provided fields', async () => {
      // Arrange
      const created = await repository.create({
        slug: 'partial-store',
        name: 'Original Name',
        welcomeMessage: 'Original message',
      });

      // Act: Update only name
      const updated = await repository.update(created.id, {
        name: 'New Name',
      });

      // Assert: welcomeMessage should remain unchanged
      expect(updated.name).toBe('New Name');
      expect(updated.welcomeMessage).toBe('Original message');
    });
  });

  describe('delete', () => {
    it('removes a tenant', async () => {
      // Arrange
      const created = await repository.create({
        slug: 'delete-me',
        name: 'To Be Deleted',
      });

      // Act
      await repository.delete(created.id);

      // Assert
      const found = await repository.findById(created.id);
      expect(found).toBeNull();
    });
  });
});
