/**
 * @fileoverview Repository Interfaces
 * Task 1.4: Repository Interfaces and Implementations
 *
 * Defines the contract for data access operations following the Repository pattern.
 * These interfaces abstract the persistence layer from business logic.
 */

import type { Tenant, VideoClip, TenantSettings, AIProvider } from '@/types';

/**
 * Data required to create a new tenant.
 */
export interface CreateTenantData {
  /** URL-friendly slug for the tenant */
  slug: string;
  /** Display name of the tenant/store */
  name: string;
  /** Optional custom welcome message for the avatar */
  welcomeMessage?: string;
}

/**
 * Data that can be updated on an existing tenant.
 * All fields are optional - only provided fields will be updated.
 */
export interface UpdateTenantData {
  /** Display name of the tenant/store */
  name?: string;
  /** Optional custom welcome message for the avatar */
  welcomeMessage?: string;
}

/**
 * Data required to create a new video clip.
 */
export interface CreateVideoClipData {
  /** The tenant this clip belongs to */
  tenantId: string;
  /** Key used to trigger this clip based on conversation state */
  triggerKey: string;
  /** Optional human-readable display name */
  displayName?: string;
  /** File path to the video file (stored in DB, mapped to 'url' in domain type) */
  filePath: string;
  /** Optional duration of the clip in milliseconds */
  durationMs?: number;
}

/**
 * Data that can be updated on an existing video clip.
 * All fields are optional - only provided fields will be updated.
 */
export interface UpdateVideoClipData {
  /** Key used to trigger this clip */
  triggerKey?: string;
  /** Optional human-readable display name */
  displayName?: string;
  /** File path to the video file */
  filePath?: string;
  /** Optional duration of the clip in milliseconds */
  durationMs?: number;
}

/**
 * Data for creating or updating tenant settings.
 * Used with upsert operation.
 */
export interface UpsertTenantSettingsData {
  /** The tenant this settings belongs to */
  tenantId: string;
  /** The AI provider to use */
  aiProvider: AIProvider;
  /** The specific AI model identifier */
  aiModel: string;
  /** API key for cloud providers (optional, will be encrypted) */
  aiApiKey?: string;
  /** Base URL for Ollama when using self-hosted AI */
  ollamaBaseUrl?: string;
}

/**
 * Repository interface for Tenant entities.
 * Provides CRUD operations for tenant management.
 */
export interface TenantRepository {
  /**
   * Find a tenant by their unique slug.
   * @param slug - The URL-friendly slug
   * @returns The tenant if found, null otherwise
   */
  findBySlug(slug: string): Promise<Tenant | null>;

  /**
   * Find a tenant by their unique ID.
   * @param id - The tenant UUID
   * @returns The tenant if found, null otherwise
   */
  findById(id: string): Promise<Tenant | null>;

  /**
   * Create a new tenant.
   * @param data - The tenant creation data
   * @returns The created tenant
   */
  create(data: CreateTenantData): Promise<Tenant>;

  /**
   * Update an existing tenant.
   * @param id - The tenant UUID
   * @param data - The fields to update
   * @returns The updated tenant
   */
  update(id: string, data: UpdateTenantData): Promise<Tenant>;

  /**
   * Delete a tenant by ID.
   * @param id - The tenant UUID
   */
  delete(id: string): Promise<void>;
}

/**
 * Repository interface for VideoClip entities.
 * Provides CRUD operations for video clip management.
 */
export interface VideoClipRepository {
  /**
   * Find all video clips for a tenant.
   * @param tenantId - The tenant UUID
   * @returns Array of video clips (empty if none found)
   */
  findByTenantId(tenantId: string): Promise<VideoClip[]>;

  /**
   * Find a video clip by its trigger key within a tenant.
   * @param tenantId - The tenant UUID
   * @param triggerKey - The trigger key
   * @returns The video clip if found, null otherwise
   */
  findByTriggerKey(tenantId: string, triggerKey: string): Promise<VideoClip | null>;

  /**
   * Create a new video clip.
   * @param data - The video clip creation data
   * @returns The created video clip
   */
  create(data: CreateVideoClipData): Promise<VideoClip>;

  /**
   * Update an existing video clip.
   * @param id - The video clip UUID
   * @param data - The fields to update
   * @returns The updated video clip
   */
  update(id: string, data: UpdateVideoClipData): Promise<VideoClip>;

  /**
   * Delete a video clip by ID.
   * @param id - The video clip UUID
   */
  delete(id: string): Promise<void>;
}

/**
 * Repository interface for TenantSettings entities.
 * Provides read and upsert operations for tenant AI configuration.
 */
export interface TenantSettingsRepository {
  /**
   * Find settings for a tenant.
   * @param tenantId - The tenant UUID
   * @returns The settings if found, null otherwise
   */
  findByTenantId(tenantId: string): Promise<TenantSettings | null>;

  /**
   * Create or update tenant settings.
   * If settings exist for the tenant, they are updated.
   * If not, new settings are created.
   * @param data - The settings data
   * @returns The created or updated settings
   */
  upsert(data: UpsertTenantSettingsData): Promise<TenantSettings>;
}
