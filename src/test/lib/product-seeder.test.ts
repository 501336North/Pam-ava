/**
 * Product Seeder Tests
 * Task 3.2: Product Seeding with Tenant Metadata
 *
 * Tests for seeding demo products with tenant association.
 */

import { describe, it, expect } from 'vitest';
import {
  getDemoProducts,
  filterProductsByTenant,
  DEMO_TENANT_ID,
  type SeedProduct,
} from '@/lib/product-seeder';

describe('Product Seeder', () => {
  describe('getDemoProducts', () => {
    it('should return products with tenant_id in metadata', () => {
      // Act
      const products = getDemoProducts();

      // Assert
      products.forEach((product) => {
        expect(product.metadata).toBeDefined();
        expect(product.metadata.tenant_id).toBe(DEMO_TENANT_ID);
      });
    });

    it('should return at least 5 sample products', () => {
      // Act
      const products = getDemoProducts();

      // Assert
      expect(products.length).toBeGreaterThanOrEqual(5);
    });

    it('should include products with required fields', () => {
      // Act
      const products = getDemoProducts();

      // Assert
      products.forEach((product) => {
        expect(product.title).toBeDefined();
        expect(product.title.length).toBeGreaterThan(0);
        expect(product.description).toBeDefined();
        expect(product.price).toBeGreaterThan(0);
        expect(product.thumbnail).toBeDefined();
      });
    });

    it('should include products from different categories', () => {
      // Act
      const products = getDemoProducts();
      const categories = new Set(products.map((p) => p.category));

      // Assert - should have variety
      expect(categories.size).toBeGreaterThanOrEqual(2);
    });
  });

  describe('filterProductsByTenant', () => {
    const mockProducts: SeedProduct[] = [
      {
        id: 'prod-1',
        title: 'Product 1',
        description: 'Desc 1',
        price: 1000,
        thumbnail: 'img1.jpg',
        category: 'accessories',
        metadata: { tenant_id: 'tenant-a' },
      },
      {
        id: 'prod-2',
        title: 'Product 2',
        description: 'Desc 2',
        price: 2000,
        thumbnail: 'img2.jpg',
        category: 'clothing',
        metadata: { tenant_id: 'tenant-b' },
      },
      {
        id: 'prod-3',
        title: 'Product 3',
        description: 'Desc 3',
        price: 3000,
        thumbnail: 'img3.jpg',
        category: 'accessories',
        metadata: { tenant_id: 'tenant-a' },
      },
    ];

    it('should filter products by tenant_id', () => {
      // Act
      const filtered = filterProductsByTenant(mockProducts, 'tenant-a');

      // Assert
      expect(filtered).toHaveLength(2);
      expect(filtered.every((p) => p.metadata.tenant_id === 'tenant-a')).toBe(true);
    });

    it('should return empty array for non-existent tenant', () => {
      // Act
      const filtered = filterProductsByTenant(mockProducts, 'non-existent');

      // Assert
      expect(filtered).toHaveLength(0);
    });

    it('should not leak products from other tenants', () => {
      // Act
      const tenantAProducts = filterProductsByTenant(mockProducts, 'tenant-a');
      const tenantBProducts = filterProductsByTenant(mockProducts, 'tenant-b');

      // Assert - no cross-tenant product leakage
      expect(tenantAProducts.some((p) => p.metadata.tenant_id === 'tenant-b')).toBe(false);
      expect(tenantBProducts.some((p) => p.metadata.tenant_id === 'tenant-a')).toBe(false);
    });
  });
});
