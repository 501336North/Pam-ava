/**
 * CartDrawer Tests
 * Task 4.4: ProductCard and CartDrawer
 *
 * Tests for the cart drawer component.
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { CartDrawer, type CartDrawerProps } from '@/components/CartDrawer';
import type { LineItem } from '@/services/cart';

describe('CartDrawer', () => {
  const mockItems: LineItem[] = [
    {
      id: 'item-1',
      variant_id: 'var-1',
      quantity: 2,
      unit_price: 2500,
      title: 'Red Hat',
      thumbnail: '/products/red-hat.jpg',
    },
    {
      id: 'item-2',
      variant_id: 'var-2',
      quantity: 1,
      unit_price: 5000,
      title: 'Blue Shirt',
      thumbnail: '/products/blue-shirt.jpg',
    },
  ];

  const defaultProps: CartDrawerProps = {
    isOpen: true,
    items: mockItems,
    total: 10000,
    onClose: vi.fn(),
    onCheckout: vi.fn(),
    onRemoveItem: vi.fn(),
    onUpdateQuantity: vi.fn(),
  };

  describe('rendering', () => {
    it('should render cart items', () => {
      render(<CartDrawer {...defaultProps} />);

      expect(screen.getByText('Red Hat')).toBeInTheDocument();
      expect(screen.getByText('Blue Shirt')).toBeInTheDocument();
    });

    it('should show item count in header', () => {
      render(<CartDrawer {...defaultProps} />);

      // 2 items with quantities 2 and 1 = 3 total
      expect(screen.getByTestId('cart-count')).toHaveTextContent('3');
    });

    it('should show empty message when no items', () => {
      render(<CartDrawer {...defaultProps} items={[]} />);

      expect(screen.getByText(/your cart is empty/i)).toBeInTheDocument();
    });

    it('should show total price', () => {
      render(<CartDrawer {...defaultProps} />);

      expect(screen.getByText('$100.00')).toBeInTheDocument();
    });
  });

  describe('visibility', () => {
    it('should be visible when isOpen is true', () => {
      render(<CartDrawer {...defaultProps} isOpen={true} />);

      expect(screen.getByTestId('cart-drawer')).toHaveClass('open');
    });

    it('should be hidden when isOpen is false', () => {
      render(<CartDrawer {...defaultProps} isOpen={false} />);

      expect(screen.getByTestId('cart-drawer')).not.toHaveClass('open');
    });
  });

  describe('interactions', () => {
    it('should call onClose when close button is clicked', () => {
      const onClose = vi.fn();
      render(<CartDrawer {...defaultProps} onClose={onClose} />);

      fireEvent.click(screen.getByTestId('close-cart'));

      expect(onClose).toHaveBeenCalled();
    });

    it('should call onCheckout when checkout button is clicked', () => {
      const onCheckout = vi.fn();
      render(<CartDrawer {...defaultProps} onCheckout={onCheckout} />);

      fireEvent.click(screen.getByRole('button', { name: /checkout/i }));

      expect(onCheckout).toHaveBeenCalled();
    });

    it('should call onRemoveItem when remove button is clicked', () => {
      const onRemoveItem = vi.fn();
      render(<CartDrawer {...defaultProps} onRemoveItem={onRemoveItem} />);

      const removeButtons = screen.getAllByTestId(/remove-item-/);
      fireEvent.click(removeButtons[0]);

      expect(onRemoveItem).toHaveBeenCalledWith('item-1');
    });
  });
});
