'use client';

/**
 * @fileoverview ChatInterface Component
 * Task 4.2: ChatInterface Component
 *
 * Chat UI with message list, input, and typing indicator.
 */

import { useState, type FormEvent } from 'react';
import type { ChatMessage, ProductSummary } from '@/types';

/**
 * Extended message type with ID and optional products.
 */
export interface MessageWithProducts extends ChatMessage {
  /** Unique message identifier */
  id: string;
  /** Optional products to display with the message */
  products?: ProductSummary[];
}

/**
 * Props for ChatInterface.
 */
export interface ChatInterfaceProps {
  messages: MessageWithProducts[];
  onSendMessage: (message: string) => void;
  isLoading: boolean;
  onAddToCart?: (product: ProductSummary) => void;
}

/**
 * Format price in dollars.
 */
function formatPrice(cents: number): string {
  return `$${cents.toFixed(2)}`;
}

/**
 * Product card component for inline display.
 */
function ProductCard({ product }: { product: ProductSummary }) {
  return (
    <div className="product-card" data-testid={`product-${product.id}`}>
      {product.thumbnail && (
        <img
          src={product.thumbnail}
          alt={product.title}
          className="product-thumbnail"
        />
      )}
      <div className="product-info">
        <span className="product-title">{product.title}</span>
        <span className="product-price">{formatPrice(product.price)}</span>
      </div>
    </div>
  );
}

/**
 * Typing indicator component.
 */
function TypingIndicator() {
  return (
    <div className="typing-indicator" data-testid="typing-indicator">
      <span className="dot" />
      <span className="dot" />
      <span className="dot" />
    </div>
  );
}

/**
 * Chat interface component.
 */
export function ChatInterface({
  messages,
  onSendMessage,
  isLoading,
}: ChatInterfaceProps) {
  const [inputValue, setInputValue] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed) return;

    onSendMessage(trimmed);
    setInputValue('');
  };

  return (
    <div className="chat-interface">
      {/* Message list */}
      <div className="message-list" data-testid="message-list">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`message message-${message.role}`}
            data-testid={`message-${index}`}
            data-role={message.role}
          >
            <div className="message-content">{message.content}</div>
            {message.products && message.products.length > 0 && (
              <div className="message-products">
                {message.products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        ))}

        {/* Typing indicator */}
        {isLoading && <TypingIndicator />}
      </div>

      {/* Input form */}
      <form
        className="chat-form"
        onSubmit={handleSubmit}
        data-testid="chat-form"
      >
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Type a message..."
          disabled={isLoading}
          className="chat-input"
        />
        <button
          type="submit"
          disabled={isLoading || !inputValue.trim()}
          className="chat-submit"
        >
          Send
        </button>
      </form>
    </div>
  );
}
