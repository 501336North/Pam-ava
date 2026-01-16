/**
 * @fileoverview Prisma Tenant Repository Implementation
 * Task 1.4: Repository Interfaces and Implementations
 *
 * Implements the TenantRepository interface using Prisma ORM.
 */

import type { PrismaClient } from '@/generated/prisma/client';
import type { Tenant } from '@/types';
import type {
  TenantRepository,
  CreateTenantData,
  UpdateTenantData,
} from './interfaces';

/**
 * Maps a Prisma Tenant model to the domain Tenant type.
 * Handles null/undefined conversion for optional fields.
 */
function mapToDomainTenant(prismaRecord: {
  id: string;
  slug: string;
  name: string;
  welcomeMessage: string | null;
}): Tenant {
  return {
    id: prismaRecord.id,
    slug: prismaRecord.slug,
    name: prismaRecord.name,
    welcomeMessage: prismaRecord.welcomeMessage ?? undefined,
  };
}

/**
 * Prisma implementation of the TenantRepository interface.
 * Provides data access operations for tenant entities using Prisma ORM.
 */
export class PrismaTenantRepository implements TenantRepository {
  private prisma: PrismaClient;

  /**
   * Creates a new PrismaTenantRepository instance.
   * @param prisma - The Prisma client instance to use for database operations
   */
  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
  }

  /**
   * Find a tenant by their unique slug.
   * @param slug - The URL-friendly slug
   * @returns The tenant if found, null otherwise
   */
  async findBySlug(slug: string): Promise<Tenant | null> {
    const tenant = await this.prisma.tenant.findUnique({
      where: { slug },
    });

    if (!tenant) {
      return null;
    }

    return mapToDomainTenant(tenant);
  }

  /**
   * Find a tenant by their unique ID.
   * @param id - The tenant UUID
   * @returns The tenant if found, null otherwise
   */
  async findById(id: string): Promise<Tenant | null> {
    const tenant = await this.prisma.tenant.findUnique({
      where: { id },
    });

    if (!tenant) {
      return null;
    }

    return mapToDomainTenant(tenant);
  }

  /**
   * Create a new tenant.
   * @param data - The tenant creation data
   * @returns The created tenant
   */
  async create(data: CreateTenantData): Promise<Tenant> {
    const tenant = await this.prisma.tenant.create({
      data: {
        slug: data.slug,
        name: data.name,
        welcomeMessage: data.welcomeMessage ?? null,
      },
    });

    return mapToDomainTenant(tenant);
  }

  /**
   * Update an existing tenant.
   * @param id - The tenant UUID
   * @param data - The fields to update
   * @returns The updated tenant
   */
  async update(id: string, data: UpdateTenantData): Promise<Tenant> {
    const updateData: { name?: string; welcomeMessage?: string | null } = {};

    if (data.name !== undefined) {
      updateData.name = data.name;
    }

    if (data.welcomeMessage !== undefined) {
      updateData.welcomeMessage = data.welcomeMessage;
    }

    const tenant = await this.prisma.tenant.update({
      where: { id },
      data: updateData,
    });

    return mapToDomainTenant(tenant);
  }

  /**
   * Delete a tenant by ID.
   * @param id - The tenant UUID
   */
  async delete(id: string): Promise<void> {
    await this.prisma.tenant.delete({
      where: { id },
    });
  }
}
