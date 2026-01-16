/**
 * @fileoverview TenantService
 * Task 2.1: Business logic for tenant resolution
 *
 * Provides tenant lookup operations with input normalization
 * and proper error handling.
 */

import type { TenantRepository } from '@/repositories/interfaces';
import type { Tenant } from '@/types';

/**
 * Error thrown when a tenant cannot be found.
 */
export class TenantNotFoundError extends Error {
  readonly slug: string;

  constructor(slug: string) {
    super(`Tenant with slug '${slug}' not found`);
    this.name = 'TenantNotFoundError';
    this.slug = slug;
  }
}

/**
 * Service for tenant-related business operations.
 */
export class TenantService {
  constructor(private readonly tenantRepository: TenantRepository) {}

  /**
   * Get a tenant by their URL slug.
   *
   * @param slug - The tenant's URL-friendly slug
   * @returns The tenant entity
   * @throws {TenantNotFoundError} When no tenant exists with the given slug
   */
  async getTenantBySlug(slug: string): Promise<Tenant> {
    // Normalize slug: lowercase and trim whitespace
    const normalizedSlug = slug.toLowerCase().trim();

    const tenant = await this.tenantRepository.findBySlug(normalizedSlug);

    if (!tenant) {
      throw new TenantNotFoundError(normalizedSlug);
    }

    return tenant;
  }
}
