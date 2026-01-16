/**
 * @fileoverview Prisma VideoClip Repository Implementation
 * Task 1.4: Repository Interfaces and Implementations
 *
 * Implements the VideoClipRepository interface using Prisma ORM.
 * Note: Database stores 'filePath' but domain type uses 'url'.
 */

import type { PrismaClient } from '@/generated/prisma/client';
import type { VideoClip } from '@/types';
import type {
  VideoClipRepository,
  CreateVideoClipData,
  UpdateVideoClipData,
} from './interfaces';

/**
 * Maps a Prisma VideoClip model to the domain VideoClip type.
 * Handles the filePath -> url transformation and null/undefined conversion.
 */
function mapToDomainVideoClip(prismaRecord: {
  id: string;
  tenantId: string;
  triggerKey: string;
  displayName: string | null;
  filePath: string;
  durationMs: number | null;
  isDefault?: boolean;
}): VideoClip {
  return {
    id: prismaRecord.id,
    tenantId: prismaRecord.tenantId,
    triggerKey: prismaRecord.triggerKey,
    label: prismaRecord.displayName ?? prismaRecord.triggerKey, // Use displayName as label, fallback to triggerKey
    displayName: prismaRecord.displayName ?? undefined,
    url: prismaRecord.filePath, // Map filePath to url
    durationMs: prismaRecord.durationMs ?? undefined,
    isDefault: prismaRecord.isDefault ?? false,
  };
}

/**
 * Prisma implementation of the VideoClipRepository interface.
 * Provides data access operations for video clip entities using Prisma ORM.
 */
export class PrismaVideoClipRepository implements VideoClipRepository {
  private prisma: PrismaClient;

  /**
   * Creates a new PrismaVideoClipRepository instance.
   * @param prisma - The Prisma client instance to use for database operations
   */
  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
  }

  /**
   * Find all video clips for a tenant.
   * @param tenantId - The tenant UUID
   * @returns Array of video clips (empty if none found)
   */
  async findByTenantId(tenantId: string): Promise<VideoClip[]> {
    const clips = await this.prisma.videoClip.findMany({
      where: { tenantId },
    });

    return clips.map(mapToDomainVideoClip);
  }

  /**
   * Find a video clip by its trigger key within a tenant.
   * @param tenantId - The tenant UUID
   * @param triggerKey - The trigger key
   * @returns The video clip if found, null otherwise
   */
  async findByTriggerKey(
    tenantId: string,
    triggerKey: string
  ): Promise<VideoClip | null> {
    const clip = await this.prisma.videoClip.findUnique({
      where: {
        tenantId_triggerKey: {
          tenantId,
          triggerKey,
        },
      },
    });

    if (!clip) {
      return null;
    }

    return mapToDomainVideoClip(clip);
  }

  /**
   * Create a new video clip.
   * @param data - The video clip creation data
   * @returns The created video clip
   */
  async create(data: CreateVideoClipData): Promise<VideoClip> {
    const clip = await this.prisma.videoClip.create({
      data: {
        tenantId: data.tenantId,
        triggerKey: data.triggerKey,
        displayName: data.displayName ?? null,
        filePath: data.filePath,
        durationMs: data.durationMs ?? null,
      },
    });

    return mapToDomainVideoClip(clip);
  }

  /**
   * Update an existing video clip.
   * @param id - The video clip UUID
   * @param data - The fields to update
   * @returns The updated video clip
   */
  async update(id: string, data: UpdateVideoClipData): Promise<VideoClip> {
    const updateData: {
      triggerKey?: string;
      displayName?: string | null;
      filePath?: string;
      durationMs?: number | null;
    } = {};

    if (data.triggerKey !== undefined) {
      updateData.triggerKey = data.triggerKey;
    }

    if (data.displayName !== undefined) {
      updateData.displayName = data.displayName;
    }

    if (data.filePath !== undefined) {
      updateData.filePath = data.filePath;
    }

    if (data.durationMs !== undefined) {
      updateData.durationMs = data.durationMs;
    }

    const clip = await this.prisma.videoClip.update({
      where: { id },
      data: updateData,
    });

    return mapToDomainVideoClip(clip);
  }

  /**
   * Delete a video clip by ID.
   * @param id - The video clip UUID
   */
  async delete(id: string): Promise<void> {
    await this.prisma.videoClip.delete({
      where: { id },
    });
  }
}
