/**
 * @fileoverview ProductContextBuilder
 * Task 2.3: Build AI context from tenant products
 *
 * Retrieves products from Medusa and formats them for AI consumption.
 */

import type { ProductSummary } from '@/types';

/**
 * A product from Medusa with variant and pricing information.
 */
export interface MedusaProduct {
  id: string;
  title: string;
  description?: string;
  variants: Array<{
    id: string;
    prices: Array<{
      amount: number;
      currency_code: string;
    }>;
  }>;
  thumbnail?: string;
  metadata?: {
    tenant_id?: string;
  };
}

/**
 * Interface for Medusa client dependency injection.
 */
export interface MedusaClient {
  getProducts(tenantId: string): Promise<MedusaProduct[]>;
}

/**
 * Result of building product context.
 */
export interface ProductContext {
  /** Products formatted as ProductSummary for frontend */
  products: ProductSummary[];
  /** Formatted string for AI prompt context */
  formattedContext: string;
}

/**
 * Formats a price in cents to a currency string.
 */
function formatPrice(amountInCents: number): string {
  return `$${(amountInCents / 100).toFixed(2)}`;
}

/**
 * Formats an array of products for inclusion in AI prompts.
 */
export function formatProductsForPrompt(
  products: Array<{ id: string; title: string; price: number; description?: string }>
): string {
  if (products.length === 0) {
    return 'No products available at this time.';
  }

  return products
    .map((p) => {
      const lines = [
        `- **${p.title}** (ID: ${p.id})`,
        `  Price: ${formatPrice(p.price * 100)}`,
      ];
      if (p.description) {
        lines.push(`  Description: ${p.description}`);
      }
      return lines.join('\n');
    })
    .join('\n\n');
}

/**
 * Builds product context for AI conversations.
 */
export class ProductContextBuilder {
  constructor(private readonly medusaClient: MedusaClient) {}

  /**
   * Build product context for a tenant.
   *
   * @param tenantId - The tenant's unique identifier
   * @returns Product context including summaries and formatted string
   */
  async buildProductContext(tenantId: string): Promise<ProductContext> {
    const medusaProducts = await this.medusaClient.getProducts(tenantId);

    if (medusaProducts.length === 0) {
      return {
        products: [],
        formattedContext: 'No products available at this time.',
      };
    }

    const products: ProductSummary[] = medusaProducts.map((p) => {
      const variant = p.variants[0];
      const price = variant?.prices[0]?.amount || 0;

      return {
        id: p.id,
        title: p.title,
        description: p.description,
        price: price / 100, // Convert cents to dollars
        thumbnail: p.thumbnail,
        variantId: variant?.id,
      };
    });

    const formattedContext = formatProductsForPrompt(products);

    return {
      products,
      formattedContext,
    };
  }
}
