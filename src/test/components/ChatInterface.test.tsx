/**
 * ChatInterface Tests
 * Task 4.2: ChatInterface Component
 *
 * Tests for the chat UI component.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ChatInterface, type ChatInterfaceProps } from '@/components/ChatInterface';
import type { ChatMessage, ProductSummary } from '@/types';

describe('ChatInterface', () => {
  const defaultProps: ChatInterfaceProps = {
    messages: [],
    onSendMessage: vi.fn(),
    isLoading: false,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('message rendering', () => {
    it('should render message list', () => {
      // Arrange
      const messages: ChatMessage[] = [
        { role: 'user', content: 'Hello' },
        { role: 'assistant', content: 'Hi there!' },
      ];

      // Act
      render(<ChatInterface {...defaultProps} messages={messages} />);

      // Assert
      expect(screen.getByText('Hello')).toBeInTheDocument();
      expect(screen.getByText('Hi there!')).toBeInTheDocument();
    });

    it('should render messages in order', () => {
      // Arrange
      const messages: ChatMessage[] = [
        { role: 'user', content: 'First message' },
        { role: 'assistant', content: 'Second message' },
        { role: 'user', content: 'Third message' },
      ];

      // Act
      render(<ChatInterface {...defaultProps} messages={messages} />);

      // Assert - use exact match pattern to avoid matching product-* testids
      const messageElements = screen.getAllByTestId(/^message-\d+$/);
      expect(messageElements).toHaveLength(3);
    });

    it('should distinguish user and assistant messages', () => {
      // Arrange
      const messages: ChatMessage[] = [
        { role: 'user', content: 'User message' },
        { role: 'assistant', content: 'Assistant message' },
      ];

      // Act
      render(<ChatInterface {...defaultProps} messages={messages} />);

      // Assert
      expect(screen.getByTestId('message-0')).toHaveAttribute('data-role', 'user');
      expect(screen.getByTestId('message-1')).toHaveAttribute('data-role', 'assistant');
    });
  });

  describe('user input', () => {
    it('should handle user input', async () => {
      // Arrange
      const user = userEvent.setup();
      render(<ChatInterface {...defaultProps} />);
      const input = screen.getByPlaceholderText(/type a message/i);

      // Act
      await user.type(input, 'Test message');

      // Assert
      expect(input).toHaveValue('Test message');
    });

    it('should call onSendMessage when form is submitted', async () => {
      // Arrange
      const onSendMessage = vi.fn();
      const user = userEvent.setup();
      render(<ChatInterface {...defaultProps} onSendMessage={onSendMessage} />);
      const input = screen.getByPlaceholderText(/type a message/i);
      const form = screen.getByTestId('chat-form');

      // Act
      await user.type(input, 'Hello!');
      fireEvent.submit(form);

      // Assert
      expect(onSendMessage).toHaveBeenCalledWith('Hello!');
    });

    it('should clear input after sending', async () => {
      // Arrange
      const user = userEvent.setup();
      render(<ChatInterface {...defaultProps} />);
      const input = screen.getByPlaceholderText(/type a message/i);
      const form = screen.getByTestId('chat-form');

      // Act
      await user.type(input, 'Test');
      fireEvent.submit(form);

      // Assert
      expect(input).toHaveValue('');
    });

    it('should not submit empty messages', async () => {
      // Arrange
      const onSendMessage = vi.fn();
      render(<ChatInterface {...defaultProps} onSendMessage={onSendMessage} />);
      const form = screen.getByTestId('chat-form');

      // Act
      fireEvent.submit(form);

      // Assert
      expect(onSendMessage).not.toHaveBeenCalled();
    });
  });

  describe('loading state', () => {
    it('should show typing indicator when loading', () => {
      // Act
      render(<ChatInterface {...defaultProps} isLoading={true} />);

      // Assert
      expect(screen.getByTestId('typing-indicator')).toBeInTheDocument();
    });

    it('should disable input when loading', () => {
      // Act
      render(<ChatInterface {...defaultProps} isLoading={true} />);
      const input = screen.getByPlaceholderText(/type a message/i);

      // Assert
      expect(input).toBeDisabled();
    });
  });

  describe('product cards', () => {
    it('should render product cards inline in messages', () => {
      // Arrange
      const products: ProductSummary[] = [
        {
          id: 'prod-1',
          title: 'Red Hat',
          price: 25,
          thumbnail: '/hat.jpg',
        },
      ];
      const messagesWithProducts: Array<ChatMessage & { products?: ProductSummary[] }> = [
        { role: 'assistant', content: 'Check out this product!', products },
      ];

      // Act
      render(
        <ChatInterface
          {...defaultProps}
          messages={messagesWithProducts}
        />
      );

      // Assert
      expect(screen.getByText('Red Hat')).toBeInTheDocument();
      expect(screen.getByText('$25.00')).toBeInTheDocument();
    });
  });
});
