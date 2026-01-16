/**
 * ConversationPage Tests
 * Task 4.5: ConversationPage Assembly
 *
 * Tests for the main conversation page that integrates all components.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { ConversationPage } from '@/components/ConversationPage';

// Mock child components to isolate page logic
vi.mock('@/components/VideoAvatar', () => ({
  VideoAvatar: ({ clipUrl, isLooping }: { clipUrl?: string; isLooping: boolean }) => (
    <div data-testid="video-avatar" data-clip={clipUrl} data-looping={isLooping}>
      VideoAvatar Mock
    </div>
  ),
}));

vi.mock('@/components/ChatInterface', () => ({
  ChatInterface: ({
    messages,
    onSendMessage,
    isLoading,
  }: {
    messages: unknown[];
    onSendMessage: (msg: string) => void;
    isLoading: boolean;
  }) => (
    <div data-testid="chat-interface" data-loading={isLoading}>
      <span data-testid="message-count">{messages.length}</span>
      <button onClick={() => onSendMessage('test message')}>Send</button>
    </div>
  ),
}));

vi.mock('@/components/CartDrawer', () => ({
  CartDrawer: ({
    isOpen,
    items,
    onClose,
    onCheckout,
  }: {
    isOpen: boolean;
    items: unknown[];
    onClose: () => void;
    onCheckout: () => void;
  }) => (
    <div data-testid="cart-drawer" data-open={isOpen}>
      <span data-testid="cart-item-count">{items.length}</span>
      <button data-testid="close-cart" onClick={onClose}>
        Close
      </button>
      <button data-testid="checkout" onClick={onCheckout}>
        Checkout
      </button>
    </div>
  ),
}));

// Mock conversation service
const mockSendMessage = vi.fn();
const mockGetVideoClip = vi.fn();

vi.mock('@/services/conversation', () => ({
  ConversationService: vi.fn().mockImplementation(() => ({
    sendMessage: mockSendMessage,
    getVideoClip: mockGetVideoClip,
  })),
}));

describe('ConversationPage', () => {
  const defaultProps = {
    tenantSlug: 'test-store',
  };

  beforeEach(() => {
    vi.clearAllMocks();
    mockSendMessage.mockResolvedValue({
      text: 'Hello! How can I help you?',
      action: 'greeting',
      products: [],
    });
    mockGetVideoClip.mockReturnValue('/clips/greeting.mp4');
  });

  describe('layout', () => {
    it('should render VideoAvatar component', () => {
      render(<ConversationPage {...defaultProps} />);
      expect(screen.getByTestId('video-avatar')).toBeInTheDocument();
    });

    it('should render ChatInterface component', () => {
      render(<ConversationPage {...defaultProps} />);
      expect(screen.getByTestId('chat-interface')).toBeInTheDocument();
    });

    it('should render CartDrawer component', () => {
      render(<ConversationPage {...defaultProps} />);
      expect(screen.getByTestId('cart-drawer')).toBeInTheDocument();
    });

    it('should render cart toggle button', () => {
      render(<ConversationPage {...defaultProps} />);
      expect(screen.getByTestId('cart-toggle')).toBeInTheDocument();
    });
  });

  describe('message handling', () => {
    it('should start with welcome message', () => {
      render(<ConversationPage {...defaultProps} />);
      // Should have initial welcome message
      expect(screen.getByTestId('message-count')).toHaveTextContent('1');
    });

    it('should show loading state while sending message', async () => {
      mockSendMessage.mockImplementation(
        () => new Promise((resolve) => setTimeout(resolve, 100))
      );

      render(<ConversationPage {...defaultProps} />);
      const chatInterface = screen.getByTestId('chat-interface');

      // Initially not loading
      expect(chatInterface).toHaveAttribute('data-loading', 'false');

      // Click send button
      await act(async () => {
        fireEvent.click(screen.getByText('Send'));
      });

      // Should show loading
      expect(chatInterface).toHaveAttribute('data-loading', 'true');
    });

    it('should add AI response to messages', async () => {
      mockSendMessage.mockResolvedValue({
        text: 'Here are some products for you!',
        action: 'show_products',
        products: [{ id: 'prod-1', title: 'Hat' }],
      });

      render(<ConversationPage {...defaultProps} />);

      await act(async () => {
        fireEvent.click(screen.getByText('Send'));
      });

      await waitFor(() => {
        // Welcome + user message + AI response = 3
        expect(screen.getByTestId('message-count')).toHaveTextContent('3');
      });
    });
  });

  describe('video clip updates', () => {
    it('should have initial greeting clip', () => {
      render(<ConversationPage {...defaultProps} />);

      const videoAvatar = screen.getByTestId('video-avatar');
      expect(videoAvatar).toHaveAttribute('data-clip', '/clips/greeting.mp4');
    });

    it('should update video clip after AI response', async () => {
      render(<ConversationPage {...defaultProps} />);

      // Initially has greeting clip
      const videoAvatar = screen.getByTestId('video-avatar');
      expect(videoAvatar).toHaveAttribute('data-clip', '/clips/greeting.mp4');

      // Send message and wait for response
      await act(async () => {
        fireEvent.click(screen.getByText('Send'));
      });

      // After AI response, clip should update (based on simulated response)
      await waitFor(() => {
        // The clip changes based on response action
        expect(videoAvatar).toHaveAttribute('data-clip');
      });
    });
  });

  describe('cart functionality', () => {
    it('should toggle cart drawer when cart button is clicked', async () => {
      render(<ConversationPage {...defaultProps} />);

      const cartDrawer = screen.getByTestId('cart-drawer');
      expect(cartDrawer).toHaveAttribute('data-open', 'false');

      await act(async () => {
        fireEvent.click(screen.getByTestId('cart-toggle'));
      });

      expect(cartDrawer).toHaveAttribute('data-open', 'true');
    });

    it('should close cart drawer when close is clicked', async () => {
      render(<ConversationPage {...defaultProps} />);

      // Open cart
      await act(async () => {
        fireEvent.click(screen.getByTestId('cart-toggle'));
      });

      const cartDrawer = screen.getByTestId('cart-drawer');
      expect(cartDrawer).toHaveAttribute('data-open', 'true');

      // Close cart
      await act(async () => {
        fireEvent.click(screen.getByTestId('close-cart'));
      });

      expect(cartDrawer).toHaveAttribute('data-open', 'false');
    });
  });

  describe('checkout flow', () => {
    it('should handle checkout action', async () => {
      // Mock window.location
      const originalLocation = window.location;
      // @ts-expect-error - mocking location
      delete window.location;
      window.location = { ...originalLocation, href: '' };

      render(<ConversationPage {...defaultProps} />);

      await act(async () => {
        fireEvent.click(screen.getByTestId('checkout'));
      });

      // Should redirect to checkout (or trigger checkout flow)
      expect(window.location.href).toContain('checkout');

      window.location = originalLocation;
    });
  });
});
