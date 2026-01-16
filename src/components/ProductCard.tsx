'use client';

/**
 * @fileoverview ProductCard Component
 * Task 4.4: ProductCard and CartDrawer
 *
 * Product card component for displaying products.
 */

import type { ProductSummary } from '@/types';

/**
 * Props for ProductCard.
 */
export interface ProductCardProps {
  product: ProductSummary;
  onAddToCart: (product: ProductSummary) => void;
}

/**
 * Format price in dollars.
 */
function formatPrice(dollars: number): string {
  return `$${dollars.toFixed(2)}`;
}

/**
 * Product card component.
 */
export function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const handleAddToCart = () => {
    onAddToCart(product);
  };

  return (
    <div className="product-card" data-testid={`product-card-${product.id}`}>
      {/* Image */}
      {product.thumbnail ? (
        <img
          src={product.thumbnail}
          alt={product.title}
          className="product-image"
        />
      ) : (
        <div className="product-placeholder" data-testid="product-placeholder">
          <span>📦</span>
        </div>
      )}

      {/* Content */}
      <div className="product-content">
        <h3 className="product-title">{product.title}</h3>
        {product.description && (
          <p className="product-description">{product.description}</p>
        )}
        <span className="product-price">{formatPrice(product.price)}</span>
      </div>

      {/* Actions */}
      <button
        type="button"
        className="add-to-cart-btn"
        onClick={handleAddToCart}
      >
        Add to Cart
      </button>
    </div>
  );
}
