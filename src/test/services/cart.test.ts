/**
 * Cart Service Tests
 * Task 3.3: Cart and Checkout Integration
 *
 * Tests for cart operations using Medusa.
 * Uses mocked Medusa client for unit testing.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { CartService, type CartClient, type Cart, type LineItem } from '@/services/cart';

describe('CartService', () => {
  let mockCartClient: CartClient;
  let cartService: CartService;

  const mockCart: Cart = {
    id: 'cart_01',
    items: [],
    subtotal: 0,
    total: 0,
    region_id: 'reg_01',
  };

  const mockLineItem: LineItem = {
    id: 'item_01',
    variant_id: 'var_01',
    quantity: 1,
    unit_price: 2500,
    title: 'Red Hat',
    thumbnail: '/products/red-hat.jpg',
  };

  beforeEach(() => {
    mockCartClient = {
      createCart: vi.fn(),
      getCart: vi.fn(),
      addItem: vi.fn(),
      removeItem: vi.fn(),
      updateItemQuantity: vi.fn(),
      getCheckoutUrl: vi.fn(),
    };

    cartService = new CartService(mockCartClient);
  });

  describe('createCart', () => {
    it('should create a new cart and return cart ID', async () => {
      // Arrange
      vi.mocked(mockCartClient.createCart).mockResolvedValue(mockCart);

      // Act
      const cartId = await cartService.createCart();

      // Assert
      expect(cartId).toBe('cart_01');
      expect(mockCartClient.createCart).toHaveBeenCalledTimes(1);
    });

    it('should accept optional region ID', async () => {
      // Arrange
      vi.mocked(mockCartClient.createCart).mockResolvedValue(mockCart);

      // Act
      await cartService.createCart('reg_us');

      // Assert
      expect(mockCartClient.createCart).toHaveBeenCalledWith('reg_us');
    });
  });

  describe('addItem', () => {
    it('should add item to cart', async () => {
      // Arrange
      const updatedCart: Cart = {
        ...mockCart,
        items: [mockLineItem],
        subtotal: 2500,
        total: 2500,
      };
      vi.mocked(mockCartClient.addItem).mockResolvedValue(updatedCart);

      // Act
      const cart = await cartService.addItem('cart_01', 'var_01', 1);

      // Assert
      expect(cart.items).toHaveLength(1);
      expect(cart.items[0].variant_id).toBe('var_01');
      expect(mockCartClient.addItem).toHaveBeenCalledWith('cart_01', 'var_01', 1);
    });

    it('should update total when item is added', async () => {
      // Arrange
      const updatedCart: Cart = {
        ...mockCart,
        items: [mockLineItem],
        subtotal: 2500,
        total: 2500,
      };
      vi.mocked(mockCartClient.addItem).mockResolvedValue(updatedCart);

      // Act
      const cart = await cartService.addItem('cart_01', 'var_01', 1);

      // Assert
      expect(cart.total).toBe(2500);
    });
  });

  describe('getCart', () => {
    it('should return cart with items', async () => {
      // Arrange
      const cartWithItems: Cart = {
        ...mockCart,
        items: [mockLineItem],
      };
      vi.mocked(mockCartClient.getCart).mockResolvedValue(cartWithItems);

      // Act
      const cart = await cartService.getCart('cart_01');

      // Assert
      expect(cart.id).toBe('cart_01');
      expect(cart.items).toHaveLength(1);
    });

    it('should return null for non-existent cart', async () => {
      // Arrange
      vi.mocked(mockCartClient.getCart).mockResolvedValue(null);

      // Act
      const cart = await cartService.getCart('invalid_cart');

      // Assert
      expect(cart).toBeNull();
    });
  });

  describe('removeItem', () => {
    it('should remove item from cart', async () => {
      // Arrange
      const emptyCart: Cart = {
        ...mockCart,
        items: [],
        subtotal: 0,
        total: 0,
      };
      vi.mocked(mockCartClient.removeItem).mockResolvedValue(emptyCart);

      // Act
      const cart = await cartService.removeItem('cart_01', 'item_01');

      // Assert
      expect(cart.items).toHaveLength(0);
      expect(mockCartClient.removeItem).toHaveBeenCalledWith('cart_01', 'item_01');
    });
  });

  describe('updateItemQuantity', () => {
    it('should update item quantity', async () => {
      // Arrange
      const updatedItem: LineItem = { ...mockLineItem, quantity: 3 };
      const updatedCart: Cart = {
        ...mockCart,
        items: [updatedItem],
        subtotal: 7500,
        total: 7500,
      };
      vi.mocked(mockCartClient.updateItemQuantity).mockResolvedValue(updatedCart);

      // Act
      const cart = await cartService.updateItemQuantity('cart_01', 'item_01', 3);

      // Assert
      expect(cart.items[0].quantity).toBe(3);
      expect(cart.total).toBe(7500);
    });
  });

  describe('getCheckoutUrl', () => {
    it('should return checkout URL for cart', async () => {
      // Arrange
      vi.mocked(mockCartClient.getCheckoutUrl).mockResolvedValue(
        'https://checkout.example.com/cart_01'
      );

      // Act
      const url = await cartService.getCheckoutUrl('cart_01');

      // Assert
      expect(url).toBe('https://checkout.example.com/cart_01');
    });
  });
});
