/**
 * @fileoverview Repository Exports
 * Task 1.4: Repository Interfaces and Implementations
 *
 * Barrel file re-exporting all repository interfaces and implementations.
 * Usage: import { PrismaTenantRepository, TenantRepository } from '@/repositories';
 */

// Interfaces
export type {
  TenantRepository,
  VideoClipRepository,
  TenantSettingsRepository,
  CreateTenantData,
  UpdateTenantData,
  CreateVideoClipData,
  UpdateVideoClipData,
  UpsertTenantSettingsData,
} from './interfaces';

// Implementations
export { PrismaTenantRepository } from './tenant';
export { PrismaVideoClipRepository } from './video-clip';
export { PrismaTenantSettingsRepository } from './tenant-settings';
