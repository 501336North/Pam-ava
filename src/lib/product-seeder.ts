/**
 * @fileoverview Product Seeder
 * Task 3.2: Product Seeding with Tenant Metadata
 *
 * Provides demo product data for the AVA MVP.
 * In production, this would be replaced by actual Medusa product creation.
 */

/**
 * Demo tenant ID for testing.
 */
export const DEMO_TENANT_ID = 'demo-store';

/**
 * A product ready to be seeded to Medusa.
 */
export interface SeedProduct {
  id: string;
  title: string;
  description: string;
  price: number; // In cents
  thumbnail: string;
  category: string;
  metadata: {
    tenant_id: string;
  };
}

/**
 * Demo products for the AVA MVP.
 */
const DEMO_PRODUCTS: SeedProduct[] = [
  {
    id: 'prod_demo_01',
    title: 'Classic Red Baseball Cap',
    description: 'A timeless red baseball cap perfect for casual outings. Made with 100% cotton.',
    price: 2499,
    thumbnail: '/products/red-cap.jpg',
    category: 'accessories',
    metadata: { tenant_id: DEMO_TENANT_ID },
  },
  {
    id: 'prod_demo_02',
    title: 'Navy Blue Polo Shirt',
    description: 'Comfortable polo shirt in navy blue. Perfect for work or weekend wear.',
    price: 4999,
    thumbnail: '/products/navy-polo.jpg',
    category: 'clothing',
    metadata: { tenant_id: DEMO_TENANT_ID },
  },
  {
    id: 'prod_demo_03',
    title: 'Leather Wallet',
    description: 'Genuine leather bifold wallet with multiple card slots and bill compartment.',
    price: 5999,
    thumbnail: '/products/leather-wallet.jpg',
    category: 'accessories',
    metadata: { tenant_id: DEMO_TENANT_ID },
  },
  {
    id: 'prod_demo_04',
    title: 'Wireless Earbuds',
    description: 'High-quality wireless earbuds with noise cancellation and 24-hour battery life.',
    price: 12999,
    thumbnail: '/products/wireless-earbuds.jpg',
    category: 'electronics',
    metadata: { tenant_id: DEMO_TENANT_ID },
  },
  {
    id: 'prod_demo_05',
    title: 'Cozy Knit Scarf',
    description: 'Soft and warm knit scarf in a neutral gray color. Perfect for chilly days.',
    price: 3499,
    thumbnail: '/products/knit-scarf.jpg',
    category: 'accessories',
    metadata: { tenant_id: DEMO_TENANT_ID },
  },
  {
    id: 'prod_demo_06',
    title: 'Casual Denim Jacket',
    description: 'Classic denim jacket with a modern fit. Versatile for any season.',
    price: 8999,
    thumbnail: '/products/denim-jacket.jpg',
    category: 'clothing',
    metadata: { tenant_id: DEMO_TENANT_ID },
  },
  {
    id: 'prod_demo_07',
    title: 'Stainless Steel Water Bottle',
    description: 'Insulated water bottle that keeps drinks cold for 24 hours or hot for 12 hours.',
    price: 2999,
    thumbnail: '/products/water-bottle.jpg',
    category: 'accessories',
    metadata: { tenant_id: DEMO_TENANT_ID },
  },
];

/**
 * Get demo products for seeding.
 */
export function getDemoProducts(): SeedProduct[] {
  return [...DEMO_PRODUCTS];
}

/**
 * Filter products by tenant ID.
 */
export function filterProductsByTenant(products: SeedProduct[], tenantId: string): SeedProduct[] {
  return products.filter((p) => p.metadata.tenant_id === tenantId);
}
