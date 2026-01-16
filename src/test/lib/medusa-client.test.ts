/**
 * Medusa Client Tests
 * Task 3.1: Medusa Backend Setup
 *
 * Tests for the Medusa client wrapper.
 * Uses mocked HTTP client for unit testing.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  MedusaClientImpl,
  createMedusaClient,
  type MedusaClientConfig,
} from '@/lib/medusa-client';
import type { HttpClient } from '@/services/ai/types';

describe('MedusaClient', () => {
  let mockHttpClient: HttpClient;
  let client: MedusaClientImpl;

  const config: MedusaClientConfig = {
    baseUrl: 'http://localhost:9000',
  };

  beforeEach(() => {
    mockHttpClient = {
      post: vi.fn(),
    };

    client = new MedusaClientImpl(config, mockHttpClient);
  });

  describe('getProducts', () => {
    const mockMedusaProducts = {
      products: [
        {
          id: 'prod_01',
          title: 'Red Hat',
          description: 'A stylish red hat',
          variants: [
            {
              id: 'variant_01',
              prices: [{ amount: 2500, currency_code: 'usd' }],
            },
          ],
          thumbnail: 'https://example.com/hat.jpg',
          metadata: { tenant_id: 'tenant-123' },
        },
        {
          id: 'prod_02',
          title: 'Blue Shirt',
          description: 'A comfortable shirt',
          variants: [
            {
              id: 'variant_02',
              prices: [{ amount: 3000, currency_code: 'usd' }],
            },
          ],
          thumbnail: 'https://example.com/shirt.jpg',
          metadata: { tenant_id: 'tenant-123' },
        },
      ],
    };

    it('should fetch products from Medusa API', async () => {
      // Arrange
      vi.mocked(mockHttpClient.post).mockResolvedValue(mockMedusaProducts);

      // Act
      const products = await client.getProducts('tenant-123');

      // Assert
      expect(products).toHaveLength(2);
      expect(products[0].id).toBe('prod_01');
      expect(products[0].title).toBe('Red Hat');
    });

    it('should filter products by tenant_id metadata', async () => {
      // Arrange
      vi.mocked(mockHttpClient.post).mockResolvedValue(mockMedusaProducts);

      // Act
      await client.getProducts('tenant-123');

      // Assert - verify the query includes tenant filter
      expect(mockHttpClient.post).toHaveBeenCalledWith(
        expect.stringContaining('/store/products'),
        expect.objectContaining({
          metadata: { tenant_id: 'tenant-123' },
        }),
        expect.any(Object)
      );
    });

    it('should return empty array when no products found', async () => {
      // Arrange
      vi.mocked(mockHttpClient.post).mockResolvedValue({ products: [] });

      // Act
      const products = await client.getProducts('tenant-123');

      // Assert
      expect(products).toHaveLength(0);
    });

    it('should handle API errors gracefully', async () => {
      // Arrange
      vi.mocked(mockHttpClient.post).mockRejectedValue(new Error('Network error'));

      // Act
      const products = await client.getProducts('tenant-123');

      // Assert - should return empty array on error
      expect(products).toHaveLength(0);
    });
  });

  describe('health check', () => {
    it('should return true when Medusa is healthy', async () => {
      // Arrange
      vi.mocked(mockHttpClient.post).mockResolvedValue({ status: 'ok' });

      // Act
      const isHealthy = await client.checkHealth();

      // Assert
      expect(isHealthy).toBe(true);
    });

    it('should return false when Medusa is unavailable', async () => {
      // Arrange
      vi.mocked(mockHttpClient.post).mockRejectedValue(new Error('Connection refused'));

      // Act
      const isHealthy = await client.checkHealth();

      // Assert
      expect(isHealthy).toBe(false);
    });
  });

  describe('createMedusaClient factory', () => {
    it('should create client with default config', () => {
      // Act
      const client = createMedusaClient({ baseUrl: 'http://localhost:9000' });

      // Assert
      expect(client).toBeInstanceOf(MedusaClientImpl);
    });
  });
});
