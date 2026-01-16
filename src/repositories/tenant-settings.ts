/**
 * @fileoverview Prisma TenantSettings Repository Implementation
 * Task 1.4: Repository Interfaces and Implementations
 *
 * Implements the TenantSettingsRepository interface using Prisma ORM.
 * Handles the secure mapping of API keys (never exposing actual key values).
 */

import type { PrismaClient } from '@/generated/prisma/client';
import type { TenantSettings, AIProvider } from '@/types';
import type {
  TenantSettingsRepository,
  UpsertTenantSettingsData,
} from './interfaces';

/**
 * Maps a Prisma TenantSettings model to the domain TenantSettings type.
 * Converts aiApiKey presence to hasApiKey boolean for security.
 */
function mapToDomainTenantSettings(prismaRecord: {
  id: string;
  tenantId: string;
  aiProvider: string;
  aiModel: string;
  aiApiKey: string | null;
  ollamaBaseUrl: string | null;
  systemPrompt?: string | null;
}): TenantSettings {
  return {
    id: prismaRecord.id,
    tenantId: prismaRecord.tenantId,
    aiProvider: prismaRecord.aiProvider as AIProvider,
    aiModel: prismaRecord.aiModel,
    aiApiKey: prismaRecord.aiApiKey,
    aiBaseUrl: prismaRecord.ollamaBaseUrl,
    systemPrompt: prismaRecord.systemPrompt ?? null,
    hasApiKey: prismaRecord.aiApiKey !== null && prismaRecord.aiApiKey !== '',
    ollamaBaseUrl: prismaRecord.ollamaBaseUrl ?? undefined,
  };
}

/**
 * Prisma implementation of the TenantSettingsRepository interface.
 * Provides data access operations for tenant AI settings using Prisma ORM.
 */
export class PrismaTenantSettingsRepository implements TenantSettingsRepository {
  private prisma: PrismaClient;

  /**
   * Creates a new PrismaTenantSettingsRepository instance.
   * @param prisma - The Prisma client instance to use for database operations
   */
  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
  }

  /**
   * Find settings for a tenant.
   * @param tenantId - The tenant UUID
   * @returns The settings if found, null otherwise
   */
  async findByTenantId(tenantId: string): Promise<TenantSettings | null> {
    const settings = await this.prisma.tenantSettings.findUnique({
      where: { tenantId },
    });

    if (!settings) {
      return null;
    }

    return mapToDomainTenantSettings(settings);
  }

  /**
   * Create or update tenant settings.
   * If settings exist for the tenant, they are updated.
   * If not, new settings are created.
   * @param data - The settings data
   * @returns The created or updated settings
   */
  async upsert(data: UpsertTenantSettingsData): Promise<TenantSettings> {
    const settings = await this.prisma.tenantSettings.upsert({
      where: { tenantId: data.tenantId },
      create: {
        tenantId: data.tenantId,
        aiProvider: data.aiProvider,
        aiModel: data.aiModel,
        aiApiKey: data.aiApiKey ?? null,
        ollamaBaseUrl: data.ollamaBaseUrl ?? null,
      },
      update: {
        aiProvider: data.aiProvider,
        aiModel: data.aiModel,
        aiApiKey: data.aiApiKey ?? null,
        ollamaBaseUrl: data.ollamaBaseUrl ?? null,
      },
    });

    return mapToDomainTenantSettings(settings);
  }
}
