'use client';

/**
 * @fileoverview ConversationPage Component
 * Task 4.5: ConversationPage Assembly
 *
 * Main conversation page that integrates VideoAvatar, ChatInterface, and CartDrawer.
 */

import { useState, useCallback } from 'react';
import { VideoAvatar } from './VideoAvatar';
import { ChatInterface, type MessageWithProducts } from './ChatInterface';
import { CartDrawer } from './CartDrawer';
import type { LineItem } from '@/services/cart';
import type { ProductSummary } from '@/types';

/**
 * Props for ConversationPage.
 */
export interface ConversationPageProps {
  tenantSlug: string;
}

/**
 * AI response from conversation service.
 */
interface AIResponse {
  text: string;
  action: string;
  products: ProductSummary[];
}

/**
 * Map AI actions to video clips.
 */
function getVideoClipForAction(action: string): string {
  const clipMap: Record<string, string> = {
    greeting: '/clips/greeting.mp4',
    show_products: '/clips/products.mp4',
    add_to_cart: '/clips/cart.mp4',
    checkout: '/clips/checkout.mp4',
    farewell: '/clips/farewell.mp4',
  };
  return clipMap[action] || '/clips/idle.mp4';
}

/**
 * Initial welcome message.
 */
const WELCOME_MESSAGE: MessageWithProducts = {
  id: 'welcome',
  role: 'assistant',
  content: 'Welcome! How can I help you find what you need today?',
  products: [],
};

/**
 * Main conversation page component.
 */
export function ConversationPage({ tenantSlug }: ConversationPageProps) {
  const [messages, setMessages] = useState<MessageWithProducts[]>([WELCOME_MESSAGE]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentClip, setCurrentClip] = useState<string>('/clips/greeting.mp4');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState<LineItem[]>([]);
  const [cartTotal, setCartTotal] = useState(0);

  /**
   * Handle sending a message.
   */
  const handleSendMessage = useCallback(
    async (content: string) => {
      // Add user message
      const userMessage: MessageWithProducts = {
        id: `user-${Date.now()}`,
        role: 'user',
        content,
        products: [],
      };

      setMessages((prev) => [...prev, userMessage]);
      setIsLoading(true);

      try {
        // Simulate conversation service call
        // In production, this would call the actual ConversationService
        const response: AIResponse = await simulateAIResponse(content);

        // Add AI response
        const aiMessage: MessageWithProducts = {
          id: `ai-${Date.now()}`,
          role: 'assistant',
          content: response.text,
          products: response.products,
        };

        setMessages((prev) => [...prev, aiMessage]);

        // Update video clip based on action
        const clip = getVideoClipForAction(response.action);
        setCurrentClip(clip);
      } catch (error) {
        console.error('Failed to get AI response:', error);
      } finally {
        setIsLoading(false);
      }
    },
    [tenantSlug]
  );

  /**
   * Handle adding product to cart.
   */
  const handleAddToCart = useCallback((product: ProductSummary) => {
    const newItem: LineItem = {
      id: `item-${Date.now()}`,
      variant_id: product.variantId || product.id,
      quantity: 1,
      unit_price: product.price * 100, // Convert to cents
      title: product.title,
      thumbnail: product.thumbnail,
    };

    setCartItems((prev) => {
      const existing = prev.find((item) => item.variant_id === newItem.variant_id);
      if (existing) {
        return prev.map((item) =>
          item.variant_id === newItem.variant_id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, newItem];
    });

    // Update total
    setCartTotal((prev) => prev + newItem.unit_price);
  }, []);

  /**
   * Handle removing item from cart.
   */
  const handleRemoveItem = useCallback((itemId: string) => {
    setCartItems((prev) => {
      const item = prev.find((i) => i.id === itemId);
      if (item) {
        setCartTotal((t) => t - item.unit_price * item.quantity);
      }
      return prev.filter((i) => i.id !== itemId);
    });
  }, []);

  /**
   * Handle updating item quantity.
   */
  const handleUpdateQuantity = useCallback((itemId: string, quantity: number) => {
    setCartItems((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, quantity } : item))
    );
  }, []);

  /**
   * Handle checkout.
   */
  const handleCheckout = useCallback(() => {
    // Redirect to checkout page
    window.location.href = `/checkout?store=${tenantSlug}`;
  }, [tenantSlug]);

  return (
    <div className="conversation-page" data-testid="conversation-page">
      {/* Video Avatar Section */}
      <div className="avatar-section">
        <VideoAvatar clipUrl={currentClip} isLooping={false} />
      </div>

      {/* Chat Section */}
      <div className="chat-section">
        <ChatInterface
          messages={messages}
          onSendMessage={handleSendMessage}
          isLoading={isLoading}
          onAddToCart={handleAddToCart}
        />
      </div>

      {/* Cart Toggle Button */}
      <button
        type="button"
        className="cart-toggle-btn"
        data-testid="cart-toggle"
        onClick={() => setIsCartOpen((prev) => !prev)}
        aria-label="Toggle cart"
      >
        🛒 {cartItems.length > 0 && <span className="cart-badge">{cartItems.length}</span>}
      </button>

      {/* Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        items={cartItems}
        total={cartTotal}
        onClose={() => setIsCartOpen(false)}
        onCheckout={handleCheckout}
        onRemoveItem={handleRemoveItem}
        onUpdateQuantity={handleUpdateQuantity}
      />
    </div>
  );
}

/**
 * Simulate AI response (placeholder for actual service integration).
 */
async function simulateAIResponse(message: string): Promise<AIResponse> {
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 100));

  // Simple keyword-based responses for demo
  const lowerMessage = message.toLowerCase();

  if (lowerMessage.includes('product') || lowerMessage.includes('show')) {
    return {
      text: 'Here are some products you might like!',
      action: 'show_products',
      products: [
        {
          id: 'prod-1',
          title: 'Sample Product',
          description: 'A great product',
          price: 25,
          thumbnail: '/products/sample.jpg',
          variantId: 'var-1',
        },
      ],
    };
  }

  if (lowerMessage.includes('cart') || lowerMessage.includes('add')) {
    return {
      text: "I've added that to your cart!",
      action: 'add_to_cart',
      products: [],
    };
  }

  if (lowerMessage.includes('checkout') || lowerMessage.includes('buy')) {
    return {
      text: 'Ready to checkout? Click the checkout button in your cart!',
      action: 'checkout',
      products: [],
    };
  }

  if (lowerMessage.includes('bye') || lowerMessage.includes('goodbye')) {
    return {
      text: 'Goodbye! Thanks for shopping with us!',
      action: 'farewell',
      products: [],
    };
  }

  return {
    text: 'How can I help you today? I can show you products or help with your cart.',
    action: 'greeting',
    products: [],
  };
}
