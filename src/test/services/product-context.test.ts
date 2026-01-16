/**
 * ProductContextBuilder Tests
 * Task 2.3: ProductContextBuilder
 *
 * Tests for building AI context from tenant products.
 * Uses mocked Medusa client following London-style TDD.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  ProductContextBuilder,
  formatProductsForPrompt,
  type MedusaClient,
  type MedusaProduct,
} from '@/services/product-context';

describe('ProductContextBuilder', () => {
  let mockMedusaClient: MedusaClient;
  let contextBuilder: ProductContextBuilder;

  const mockProducts: MedusaProduct[] = [
    {
      id: 'prod-1',
      title: 'Red Hat',
      description: 'A stylish red hat',
      variants: [
        {
          id: 'var-1',
          prices: [{ amount: 2500, currency_code: 'usd' }],
        },
      ],
      thumbnail: 'https://example.com/red-hat.jpg',
      metadata: { tenant_id: 'tenant-123' },
    },
    {
      id: 'prod-2',
      title: 'Blue Shirt',
      description: 'A comfortable blue shirt',
      variants: [
        {
          id: 'var-2',
          prices: [{ amount: 3000, currency_code: 'usd' }],
        },
      ],
      thumbnail: 'https://example.com/blue-shirt.jpg',
      metadata: { tenant_id: 'tenant-123' },
    },
  ];

  beforeEach(() => {
    mockMedusaClient = {
      getProducts: vi.fn(),
    };

    contextBuilder = new ProductContextBuilder(mockMedusaClient);
  });

  describe('buildProductContext', () => {
    it('should include all tenant products in context', async () => {
      // Arrange
      vi.mocked(mockMedusaClient.getProducts).mockResolvedValue(mockProducts);

      // Act
      const result = await contextBuilder.buildProductContext('tenant-123');

      // Assert
      expect(result.products).toHaveLength(2);
      expect(result.products[0].id).toBe('prod-1');
      expect(result.products[1].id).toBe('prod-2');
    });

    it('should format products for AI consumption', async () => {
      // Arrange
      vi.mocked(mockMedusaClient.getProducts).mockResolvedValue(mockProducts);

      // Act
      const result = await contextBuilder.buildProductContext('tenant-123');

      // Assert
      expect(result.formattedContext).toContain('Red Hat');
      expect(result.formattedContext).toContain('$25.00');
      expect(result.formattedContext).toContain('Blue Shirt');
      expect(result.formattedContext).toContain('$30.00');
    });

    it('should handle empty product catalog', async () => {
      // Arrange
      vi.mocked(mockMedusaClient.getProducts).mockResolvedValue([]);

      // Act
      const result = await contextBuilder.buildProductContext('tenant-123');

      // Assert
      expect(result.products).toHaveLength(0);
      expect(result.formattedContext).toContain('No products available');
    });

    it('should only include products for specified tenant', async () => {
      // Arrange
      vi.mocked(mockMedusaClient.getProducts).mockResolvedValue(mockProducts);

      // Act
      await contextBuilder.buildProductContext('tenant-123');

      // Assert
      expect(mockMedusaClient.getProducts).toHaveBeenCalledWith('tenant-123');
      expect(mockMedusaClient.getProducts).toHaveBeenCalledTimes(1);
    });

    it('should include product descriptions in context', async () => {
      // Arrange
      vi.mocked(mockMedusaClient.getProducts).mockResolvedValue(mockProducts);

      // Act
      const result = await contextBuilder.buildProductContext('tenant-123');

      // Assert
      expect(result.formattedContext).toContain('A stylish red hat');
      expect(result.formattedContext).toContain('A comfortable blue shirt');
    });

    it('should return product summaries with variant IDs', async () => {
      // Arrange
      vi.mocked(mockMedusaClient.getProducts).mockResolvedValue(mockProducts);

      // Act
      const result = await contextBuilder.buildProductContext('tenant-123');

      // Assert
      expect(result.products[0].variantId).toBe('var-1');
      expect(result.products[1].variantId).toBe('var-2');
    });

    it('should handle products without descriptions', async () => {
      // Arrange
      const productsWithoutDesc: MedusaProduct[] = [
        {
          id: 'prod-3',
          title: 'Simple Item',
          variants: [
            {
              id: 'var-3',
              prices: [{ amount: 1000, currency_code: 'usd' }],
            },
          ],
          metadata: { tenant_id: 'tenant-123' },
        },
      ];
      vi.mocked(mockMedusaClient.getProducts).mockResolvedValue(productsWithoutDesc);

      // Act
      const result = await contextBuilder.buildProductContext('tenant-123');

      // Assert
      expect(result.products[0].title).toBe('Simple Item');
      expect(result.products[0].description).toBeUndefined();
    });
  });

  describe('formatProductsForPrompt', () => {
    it('should format products in a readable format', () => {
      // Arrange
      const products = [
        { id: 'p1', title: 'Hat', price: 25, description: 'Nice hat' },
        { id: 'p2', title: 'Shirt', price: 30, description: 'Blue shirt' },
      ];

      // Act
      const result = formatProductsForPrompt(products);

      // Assert
      expect(result).toContain('Hat');
      expect(result).toContain('$25.00');
      expect(result).toContain('Nice hat');
      expect(result).toContain('Shirt');
      expect(result).toContain('$30.00');
    });

    it('should include product IDs for reference', () => {
      // Arrange
      const products = [{ id: 'prod-abc', title: 'Item', price: 10 }];

      // Act
      const result = formatProductsForPrompt(products);

      // Assert
      expect(result).toContain('prod-abc');
    });

    it('should handle products without descriptions', () => {
      // Arrange
      const products = [{ id: 'p1', title: 'Basic', price: 15 }];

      // Act
      const result = formatProductsForPrompt(products);

      // Assert
      expect(result).toContain('Basic');
      expect(result).toContain('$15.00');
    });

    it('should return empty message for empty array', () => {
      // Act
      const result = formatProductsForPrompt([]);

      // Assert
      expect(result).toContain('No products available');
    });
  });
});
