/**
 * ProductCard Tests
 * Task 4.4: ProductCard and CartDrawer
 *
 * Tests for the product card component.
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ProductCard, type ProductCardProps } from '@/components/ProductCard';
import type { ProductSummary } from '@/types';

describe('ProductCard', () => {
  const mockProduct: ProductSummary = {
    id: 'prod-1',
    title: 'Red Hat',
    description: 'A stylish red hat',
    price: 25,
    thumbnail: '/products/red-hat.jpg',
    variantId: 'var-1',
  };

  const defaultProps: ProductCardProps = {
    product: mockProduct,
    onAddToCart: vi.fn(),
  };

  describe('rendering', () => {
    it('should render product title', () => {
      render(<ProductCard {...defaultProps} />);
      expect(screen.getByText('Red Hat')).toBeInTheDocument();
    });

    it('should render product price', () => {
      render(<ProductCard {...defaultProps} />);
      expect(screen.getByText('$25.00')).toBeInTheDocument();
    });

    it('should render product image', () => {
      render(<ProductCard {...defaultProps} />);
      const img = screen.getByRole('img');
      expect(img).toHaveAttribute('src', '/products/red-hat.jpg');
      expect(img).toHaveAttribute('alt', 'Red Hat');
    });

    it('should render product description when provided', () => {
      render(<ProductCard {...defaultProps} />);
      expect(screen.getByText('A stylish red hat')).toBeInTheDocument();
    });

    it('should handle missing description', () => {
      const productWithoutDesc = { ...mockProduct, description: undefined };
      render(<ProductCard {...defaultProps} product={productWithoutDesc} />);
      expect(screen.getByText('Red Hat')).toBeInTheDocument();
    });

    it('should handle missing thumbnail', () => {
      const productWithoutImg = { ...mockProduct, thumbnail: undefined };
      render(<ProductCard {...defaultProps} product={productWithoutImg} />);
      expect(screen.getByTestId('product-placeholder')).toBeInTheDocument();
    });
  });

  describe('add to cart', () => {
    it('should call onAddToCart when button is clicked', () => {
      const onAddToCart = vi.fn();
      render(<ProductCard {...defaultProps} onAddToCart={onAddToCart} />);

      const button = screen.getByRole('button', { name: /add to cart/i });
      fireEvent.click(button);

      expect(onAddToCart).toHaveBeenCalledWith(mockProduct);
    });

    it('should have Add to Cart button', () => {
      render(<ProductCard {...defaultProps} />);
      expect(screen.getByRole('button', { name: /add to cart/i })).toBeInTheDocument();
    });
  });
});
