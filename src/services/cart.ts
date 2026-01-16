/**
 * @fileoverview Cart Service
 * Task 3.3: Cart and Checkout Integration
 *
 * Service for managing shopping cart operations via Medusa.
 */

/**
 * A line item in the cart.
 */
export interface LineItem {
  id: string;
  variant_id: string;
  quantity: number;
  unit_price: number;
  title: string;
  thumbnail?: string;
}

/**
 * A shopping cart.
 */
export interface Cart {
  id: string;
  items: LineItem[];
  subtotal: number;
  total: number;
  region_id: string;
}

/**
 * Interface for cart operations (dependency injection).
 */
export interface CartClient {
  createCart(regionId?: string): Promise<Cart>;
  getCart(cartId: string): Promise<Cart | null>;
  addItem(cartId: string, variantId: string, quantity: number): Promise<Cart>;
  removeItem(cartId: string, itemId: string): Promise<Cart>;
  updateItemQuantity(cartId: string, itemId: string, quantity: number): Promise<Cart>;
  getCheckoutUrl(cartId: string): Promise<string>;
}

/**
 * Service for cart operations.
 */
export class CartService {
  constructor(private readonly cartClient: CartClient) {}

  /**
   * Create a new cart.
   * @param regionId - Optional region ID for the cart
   * @returns The cart ID
   */
  async createCart(regionId?: string): Promise<string> {
    const cart = await this.cartClient.createCart(regionId);
    return cart.id;
  }

  /**
   * Get a cart by ID.
   * @param cartId - The cart ID
   * @returns The cart or null if not found
   */
  async getCart(cartId: string): Promise<Cart | null> {
    return this.cartClient.getCart(cartId);
  }

  /**
   * Add an item to the cart.
   * @param cartId - The cart ID
   * @param variantId - The product variant ID
   * @param quantity - The quantity to add
   * @returns The updated cart
   */
  async addItem(cartId: string, variantId: string, quantity: number): Promise<Cart> {
    return this.cartClient.addItem(cartId, variantId, quantity);
  }

  /**
   * Remove an item from the cart.
   * @param cartId - The cart ID
   * @param itemId - The line item ID
   * @returns The updated cart
   */
  async removeItem(cartId: string, itemId: string): Promise<Cart> {
    return this.cartClient.removeItem(cartId, itemId);
  }

  /**
   * Update the quantity of an item in the cart.
   * @param cartId - The cart ID
   * @param itemId - The line item ID
   * @param quantity - The new quantity
   * @returns The updated cart
   */
  async updateItemQuantity(cartId: string, itemId: string, quantity: number): Promise<Cart> {
    return this.cartClient.updateItemQuantity(cartId, itemId, quantity);
  }

  /**
   * Get the checkout URL for a cart.
   * @param cartId - The cart ID
   * @returns The checkout URL
   */
  async getCheckoutUrl(cartId: string): Promise<string> {
    return this.cartClient.getCheckoutUrl(cartId);
  }
}
