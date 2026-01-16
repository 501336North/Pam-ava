'use client';

/**
 * @fileoverview CartDrawer Component
 * Task 4.4: ProductCard and CartDrawer
 *
 * Cart drawer component for displaying cart items.
 */

import type { LineItem } from '@/services/cart';

/**
 * Props for CartDrawer.
 */
export interface CartDrawerProps {
  isOpen: boolean;
  items: LineItem[];
  total: number;
  onClose: () => void;
  onCheckout: () => void;
  onRemoveItem: (itemId: string) => void;
  onUpdateQuantity: (itemId: string, quantity: number) => void;
}

/**
 * Format price from cents to dollars.
 */
function formatPrice(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

/**
 * Calculate total item count.
 */
function getTotalItemCount(items: LineItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

/**
 * Cart line item component.
 */
function CartItem({
  item,
  onRemove,
}: {
  item: LineItem;
  onRemove: () => void;
}) {
  return (
    <div className="cart-item" data-testid={`cart-item-${item.id}`}>
      {item.thumbnail && (
        <img
          src={item.thumbnail}
          alt={item.title}
          className="cart-item-thumbnail"
        />
      )}
      <div className="cart-item-info">
        <span className="cart-item-title">{item.title}</span>
        <span className="cart-item-quantity">Qty: {item.quantity}</span>
        <span className="cart-item-price">
          {formatPrice(item.unit_price * item.quantity)}
        </span>
      </div>
      <button
        type="button"
        className="remove-item-btn"
        data-testid={`remove-item-${item.id}`}
        onClick={onRemove}
        aria-label={`Remove ${item.title}`}
      >
        ×
      </button>
    </div>
  );
}

/**
 * Cart drawer component.
 */
export function CartDrawer({
  isOpen,
  items,
  total,
  onClose,
  onCheckout,
  onRemoveItem,
}: CartDrawerProps) {
  const itemCount = getTotalItemCount(items);
  const isEmpty = items.length === 0;

  return (
    <div
      className={`cart-drawer ${isOpen ? 'open' : ''}`}
      data-testid="cart-drawer"
    >
      {/* Header */}
      <div className="cart-header">
        <h2 className="cart-title">
          Your Cart{' '}
          <span className="cart-count" data-testid="cart-count">
            {itemCount}
          </span>
        </h2>
        <button
          type="button"
          className="close-cart-btn"
          data-testid="close-cart"
          onClick={onClose}
          aria-label="Close cart"
        >
          ×
        </button>
      </div>

      {/* Content */}
      <div className="cart-content">
        {isEmpty ? (
          <p className="cart-empty">Your cart is empty</p>
        ) : (
          <div className="cart-items">
            {items.map((item) => (
              <CartItem
                key={item.id}
                item={item}
                onRemove={() => onRemoveItem(item.id)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      {!isEmpty && (
        <div className="cart-footer">
          <div className="cart-total">
            <span>Total:</span>
            <span className="total-price">{formatPrice(total)}</span>
          </div>
          <button
            type="button"
            className="checkout-btn"
            onClick={onCheckout}
          >
            Checkout
          </button>
        </div>
      )}
    </div>
  );
}
