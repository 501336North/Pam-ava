/**
 * TenantProvider Tests
 * Task 4.1: TenantProvider and Routing
 *
 * Tests for the tenant context provider and URL routing.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { TenantProvider, useTenant } from '@/components/TenantProvider';
import type { Tenant } from '@/types';

// Mock the tenant service
vi.mock('@/services/tenant', () => ({
  TenantService: vi.fn().mockImplementation(() => ({
    getTenantBySlug: vi.fn(),
  })),
  TenantNotFoundError: class TenantNotFoundError extends Error {
    slug: string;
    constructor(slug: string) {
      super(`Tenant not found: ${slug}`);
      this.slug = slug;
      this.name = 'TenantNotFoundError';
    }
  },
}));

// Test component to access context
function TestConsumer() {
  const { tenant, isLoading, error } = useTenant();

  if (isLoading) return <div data-testid="loading">Loading...</div>;
  if (error) return <div data-testid="error">{error}</div>;
  if (tenant) return <div data-testid="tenant">{tenant.name}</div>;
  return <div data-testid="no-store">No store selected</div>;
}

describe('TenantProvider', () => {
  const mockTenant: Tenant = {
    id: 'tenant-123',
    slug: 'demo-store',
    name: 'Demo Store',
    welcomeMessage: 'Welcome!',
  };

  beforeEach(() => {
    vi.clearAllMocks();
    // Reset URL
    window.history.pushState({}, '', '/');
  });

  describe('URL parameter extraction', () => {
    it('should extract store from URL query parameter', async () => {
      // Arrange
      window.history.pushState({}, '', '/?store=demo-store');

      const mockGetTenant = vi.fn().mockResolvedValue(mockTenant);

      // Act
      render(
        <TenantProvider getTenant={mockGetTenant}>
          <TestConsumer />
        </TenantProvider>
      );

      // Assert
      await waitFor(() => {
        expect(screen.getByTestId('tenant')).toHaveTextContent('Demo Store');
      });
      expect(mockGetTenant).toHaveBeenCalledWith('demo-store');
    });

    it('should show prompt when no store param provided', async () => {
      // Arrange - no store param in URL
      window.history.pushState({}, '', '/');

      // Act
      render(
        <TenantProvider getTenant={vi.fn()}>
          <TestConsumer />
        </TenantProvider>
      );

      // Assert
      await waitFor(() => {
        expect(screen.getByTestId('no-store')).toBeInTheDocument();
      });
    });
  });

  describe('tenant loading', () => {
    it('should show loading state while fetching tenant', async () => {
      // Arrange
      window.history.pushState({}, '', '/?store=demo-store');
      const mockGetTenant = vi.fn().mockImplementation(
        () => new Promise((resolve) => setTimeout(() => resolve(mockTenant), 100))
      );

      // Act
      render(
        <TenantProvider getTenant={mockGetTenant}>
          <TestConsumer />
        </TenantProvider>
      );

      // Assert - should show loading initially
      expect(screen.getByTestId('loading')).toBeInTheDocument();

      // Wait for tenant to load
      await waitFor(() => {
        expect(screen.getByTestId('tenant')).toBeInTheDocument();
      });
    });

    it('should load tenant configuration on mount', async () => {
      // Arrange
      window.history.pushState({}, '', '/?store=my-store');
      const mockGetTenant = vi.fn().mockResolvedValue({
        ...mockTenant,
        slug: 'my-store',
        name: 'My Store',
      });

      // Act
      render(
        <TenantProvider getTenant={mockGetTenant}>
          <TestConsumer />
        </TenantProvider>
      );

      // Assert
      await waitFor(() => {
        expect(mockGetTenant).toHaveBeenCalledWith('my-store');
        expect(screen.getByTestId('tenant')).toHaveTextContent('My Store');
      });
    });
  });

  describe('error handling', () => {
    it('should show error for invalid store', async () => {
      // Arrange
      window.history.pushState({}, '', '/?store=invalid-store');
      const mockGetTenant = vi.fn().mockRejectedValue(
        new Error('Tenant not found')
      );

      // Act
      render(
        <TenantProvider getTenant={mockGetTenant}>
          <TestConsumer />
        </TenantProvider>
      );

      // Assert
      await waitFor(() => {
        expect(screen.getByTestId('error')).toBeInTheDocument();
      });
    });
  });

  describe('useTenant hook', () => {
    it('should throw error when used outside provider', () => {
      // Arrange & Act & Assert
      expect(() => {
        render(<TestConsumer />);
      }).toThrow('useTenant must be used within a TenantProvider');
    });
  });
});
