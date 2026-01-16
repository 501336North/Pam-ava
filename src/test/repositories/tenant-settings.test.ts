/**
 * @fileoverview TenantSettingsRepository Tests
 * Task 1.4: Repository Interfaces and Implementations
 *
 * Tests for the TenantSettingsRepository using a test database.
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { PrismaClient } from '@/generated/prisma/client';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import { PrismaTenantSettingsRepository } from '@/repositories/tenant-settings';
import { PrismaTenantRepository } from '@/repositories/tenant';
import type { TenantSettingsRepository, TenantRepository } from '@/repositories/interfaces';
import fs from 'fs';
import path from 'path';

// Use a unique file-based database for this test file
const TEST_DB_PATH = path.join(process.cwd(), 'test-tenant-settings-repo.db');

// Create a test-specific Prisma client
const createTestPrisma = () => {
  const adapter = new PrismaBetterSqlite3({ url: `file:${TEST_DB_PATH}` });
  return new PrismaClient({ adapter });
};

describe('TenantSettingsRepository', () => {
  let prisma: PrismaClient;
  let repository: TenantSettingsRepository;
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
      CREATE TABLE IF NOT EXISTS tenant_settings (
        id TEXT PRIMARY KEY,
        tenant_id TEXT UNIQUE NOT NULL,
        ai_provider TEXT DEFAULT 'OPENROUTER',
        ai_model TEXT DEFAULT 'openai/gpt-4o',
        ai_api_key TEXT,
        ollama_base_url TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE
      )
    `;

    tenantRepository = new PrismaTenantRepository(prisma);
    repository = new PrismaTenantSettingsRepository(prisma);
  });

  beforeEach(async () => {
    // Clean up data between tests (settings first due to FK)
    await prisma.$executeRaw`DELETE FROM tenant_settings`;
    await prisma.$executeRaw`DELETE FROM tenants`;

    // Create a test tenant for settings
    const tenant = await tenantRepository.create({
      slug: 'settings-tenant',
      name: 'Settings Tenant',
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
    it('returns settings for existing tenant', async () => {
      // Arrange: Create settings
      await repository.upsert({
        tenantId: testTenantId,
        aiProvider: 'OPENROUTER',
        aiModel: 'anthropic/claude-3-opus',
        aiApiKey: 'sk-test-key',
      });

      // Act
      const found = await repository.findByTenantId(testTenantId);

      // Assert
      expect(found).not.toBeNull();
      expect(found?.tenantId).toBe(testTenantId);
      expect(found?.aiProvider).toBe('OPENROUTER');
      expect(found?.aiModel).toBe('anthropic/claude-3-opus');
      expect(found?.hasApiKey).toBe(true); // API key is set
      expect(found?.ollamaBaseUrl).toBeUndefined();
    });

    it('returns null for non-existent tenant', async () => {
      // Act
      const found = await repository.findByTenantId('non-existent-id');

      // Assert
      expect(found).toBeNull();
    });

    it('returns hasApiKey false when no API key is set', async () => {
      // Arrange: Create settings without API key
      await repository.upsert({
        tenantId: testTenantId,
        aiProvider: 'OLLAMA',
        aiModel: 'llama2',
        ollamaBaseUrl: 'http://localhost:11434',
      });

      // Act
      const found = await repository.findByTenantId(testTenantId);

      // Assert
      expect(found?.hasApiKey).toBe(false);
      expect(found?.ollamaBaseUrl).toBe('http://localhost:11434');
    });
  });

  describe('upsert', () => {
    it('creates settings if not exist', async () => {
      // Create another tenant for fresh upsert
      const newTenant = await tenantRepository.create({
        slug: 'new-tenant',
        name: 'New Tenant',
      });

      // Act
      const settings = await repository.upsert({
        tenantId: newTenant.id,
        aiProvider: 'OPENROUTER',
        aiModel: 'openai/gpt-4-turbo',
        aiApiKey: 'sk-new-key',
      });

      // Assert
      expect(settings.tenantId).toBe(newTenant.id);
      expect(settings.aiProvider).toBe('OPENROUTER');
      expect(settings.aiModel).toBe('openai/gpt-4-turbo');
      expect(settings.hasApiKey).toBe(true);
    });

    it('updates settings if exist', async () => {
      // Arrange: Create initial settings
      await repository.upsert({
        tenantId: testTenantId,
        aiProvider: 'OPENROUTER',
        aiModel: 'openai/gpt-3.5-turbo',
        aiApiKey: 'sk-old-key',
      });

      // Act: Update settings
      const updated = await repository.upsert({
        tenantId: testTenantId,
        aiProvider: 'OLLAMA',
        aiModel: 'codellama',
        ollamaBaseUrl: 'http://localhost:11434',
      });

      // Assert
      expect(updated.tenantId).toBe(testTenantId);
      expect(updated.aiProvider).toBe('OLLAMA');
      expect(updated.aiModel).toBe('codellama');
      expect(updated.ollamaBaseUrl).toBe('http://localhost:11434');
      // Note: hasApiKey depends on whether upsert clears the key or keeps it
    });

    it('creates settings for Ollama provider', async () => {
      // Create another tenant
      const ollamaTenant = await tenantRepository.create({
        slug: 'ollama-tenant',
        name: 'Ollama Tenant',
      });

      // Act
      const settings = await repository.upsert({
        tenantId: ollamaTenant.id,
        aiProvider: 'OLLAMA',
        aiModel: 'mistral',
        ollamaBaseUrl: 'http://192.168.1.100:11434',
      });

      // Assert
      expect(settings.aiProvider).toBe('OLLAMA');
      expect(settings.aiModel).toBe('mistral');
      expect(settings.ollamaBaseUrl).toBe('http://192.168.1.100:11434');
      expect(settings.hasApiKey).toBe(false);
    });
  });
});
