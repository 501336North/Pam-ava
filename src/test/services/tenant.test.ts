/**
 * TenantService Tests
 * Task 2.1: TenantService
 *
 * Tests for the tenant resolution business logic.
 * Uses mocked TenantRepository following London-style TDD.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { TenantService, TenantNotFoundError } from '@/services/tenant';
import type { TenantRepository } from '@/repositories/interfaces';
import type { Tenant } from '@/types';

describe('TenantService', () => {
  let mockTenantRepository: TenantRepository;
  let tenantService: TenantService;

  const mockTenant: Tenant = {
    id: 'tenant-123',
    slug: 'demo-store',
    name: 'Demo Store',
    welcomeMessage: 'Welcome to our store!',
  };

  beforeEach(() => {
    // Create mock repository
    mockTenantRepository = {
      findBySlug: vi.fn(),
      findById: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    };

    // Create service with mocked dependency
    tenantService = new TenantService(mockTenantRepository);
  });

  describe('getTenantBySlug', () => {
    it('should return tenant for valid slug', async () => {
      // Arrange
      vi.mocked(mockTenantRepository.findBySlug).mockResolvedValue(mockTenant);

      // Act
      const result = await tenantService.getTenantBySlug('demo-store');

      // Assert
      expect(result).toEqual(mockTenant);
      expect(mockTenantRepository.findBySlug).toHaveBeenCalledWith('demo-store');
      expect(mockTenantRepository.findBySlug).toHaveBeenCalledTimes(1);
    });

    it('should throw TenantNotFoundError for invalid slug', async () => {
      // Arrange
      vi.mocked(mockTenantRepository.findBySlug).mockResolvedValue(null);

      // Act & Assert
      await expect(tenantService.getTenantBySlug('invalid-store')).rejects.toThrow(
        TenantNotFoundError
      );
      await expect(tenantService.getTenantBySlug('invalid-store')).rejects.toThrow(
        "Tenant with slug 'invalid-store' not found"
      );
    });

    it('should include welcome message in response', async () => {
      // Arrange
      const tenantWithWelcome: Tenant = {
        ...mockTenant,
        welcomeMessage: 'Hello! Welcome to our amazing store!',
      };
      vi.mocked(mockTenantRepository.findBySlug).mockResolvedValue(tenantWithWelcome);

      // Act
      const result = await tenantService.getTenantBySlug('demo-store');

      // Assert
      expect(result.welcomeMessage).toBe('Hello! Welcome to our amazing store!');
    });

    it('should handle tenant without welcome message', async () => {
      // Arrange
      const tenantWithoutWelcome: Tenant = {
        id: 'tenant-456',
        slug: 'minimal-store',
        name: 'Minimal Store',
        welcomeMessage: null,
      };
      vi.mocked(mockTenantRepository.findBySlug).mockResolvedValue(tenantWithoutWelcome);

      // Act
      const result = await tenantService.getTenantBySlug('minimal-store');

      // Assert
      expect(result.welcomeMessage).toBeNull();
    });

    it('should normalize slug to lowercase', async () => {
      // Arrange
      vi.mocked(mockTenantRepository.findBySlug).mockResolvedValue(mockTenant);

      // Act
      await tenantService.getTenantBySlug('Demo-Store');

      // Assert
      expect(mockTenantRepository.findBySlug).toHaveBeenCalledWith('demo-store');
    });

    it('should trim whitespace from slug', async () => {
      // Arrange
      vi.mocked(mockTenantRepository.findBySlug).mockResolvedValue(mockTenant);

      // Act
      await tenantService.getTenantBySlug('  demo-store  ');

      // Assert
      expect(mockTenantRepository.findBySlug).toHaveBeenCalledWith('demo-store');
    });
  });

  describe('TenantNotFoundError', () => {
    it('should be an instance of Error', () => {
      const error = new TenantNotFoundError('test-slug');
      expect(error).toBeInstanceOf(Error);
    });

    it('should have correct name property', () => {
      const error = new TenantNotFoundError('test-slug');
      expect(error.name).toBe('TenantNotFoundError');
    });

    it('should include slug in message', () => {
      const error = new TenantNotFoundError('my-store');
      expect(error.message).toContain('my-store');
    });

    it('should expose slug property', () => {
      const error = new TenantNotFoundError('test-slug');
      expect(error.slug).toBe('test-slug');
    });
  });
});
