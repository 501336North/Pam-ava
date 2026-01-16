/**
 * ConversationService Tests
 * Task 2.5: ConversationService
 *
 * Tests for orchestrating the conversation flow.
 * Uses mocked collaborators following London-style TDD.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ConversationService } from '@/services/conversation';
import type { AIProvider, AIResponse } from '@/services/ai/types';
import type { ProductContextBuilder, ProductContext } from '@/services/product-context';
import type { VideoClipResolver } from '@/services/video-clip-resolver';
import type { SendMessageRequest, ProductSummary } from '@/types';

describe('ConversationService', () => {
  let mockAIProvider: AIProvider;
  let mockProductContextBuilder: { buildProductContext: ReturnType<typeof vi.fn> };
  let mockVideoClipResolver: { resolveClip: ReturnType<typeof vi.fn> };
  let conversationService: ConversationService;

  const mockProducts: ProductSummary[] = [
    {
      id: 'prod-1',
      title: 'Red Hat',
      description: 'A stylish red hat',
      price: 25,
      thumbnail: 'https://example.com/hat.jpg',
      variantId: 'var-1',
    },
    {
      id: 'prod-2',
      title: 'Blue Shirt',
      description: 'A comfortable blue shirt',
      price: 30,
      thumbnail: 'https://example.com/shirt.jpg',
      variantId: 'var-2',
    },
  ];

  const mockProductContext: ProductContext = {
    products: mockProducts,
    formattedContext: 'Product 1: Red Hat - $25\nProduct 2: Blue Shirt - $30',
  };

  const mockVideoClip = {
    id: 'clip-1',
    triggerKey: 'found_products',
    url: '/clips/found_products.mp4',
    durationMs: 4000,
  };

  beforeEach(() => {
    mockAIProvider = {
      chat: vi.fn(),
    };

    mockProductContextBuilder = {
      buildProductContext: vi.fn(),
    };

    mockVideoClipResolver = {
      resolveClip: vi.fn(),
    };

    conversationService = new ConversationService(
      mockAIProvider,
      mockProductContextBuilder as unknown as ProductContextBuilder,
      mockVideoClipResolver as unknown as VideoClipResolver
    );
  });

  describe('processMessage', () => {
    it('should send message to AI provider', async () => {
      // Arrange
      const request: SendMessageRequest = {
        tenantId: 'tenant-123',
        message: 'What products do you have?',
      };
      const aiResponse: AIResponse = {
        message: 'Here are some products!',
        action: 'show_products',
        clipTrigger: 'found_products',
        productIds: ['prod-1'],
      };
      mockProductContextBuilder.buildProductContext.mockResolvedValue(mockProductContext);
      vi.mocked(mockAIProvider.chat).mockResolvedValue(aiResponse);
      mockVideoClipResolver.resolveClip.mockResolvedValue(mockVideoClip);

      // Act
      await conversationService.processMessage(request);

      // Assert
      expect(mockAIProvider.chat).toHaveBeenCalledTimes(1);
      expect(mockAIProvider.chat).toHaveBeenCalledWith(
        expect.objectContaining({
          messages: expect.arrayContaining([
            expect.objectContaining({ role: 'user', content: 'What products do you have?' }),
          ]),
        })
      );
    });

    it('should include product context in AI request', async () => {
      // Arrange
      const request: SendMessageRequest = {
        tenantId: 'tenant-123',
        message: 'Show me something',
      };
      mockProductContextBuilder.buildProductContext.mockResolvedValue(mockProductContext);
      vi.mocked(mockAIProvider.chat).mockResolvedValue({
        message: 'Sure!',
      });
      mockVideoClipResolver.resolveClip.mockResolvedValue(mockVideoClip);

      // Act
      await conversationService.processMessage(request);

      // Assert
      expect(mockProductContextBuilder.buildProductContext).toHaveBeenCalledWith('tenant-123');
      expect(mockAIProvider.chat).toHaveBeenCalledWith(
        expect.objectContaining({
          productContext: mockProductContext.formattedContext,
        })
      );
    });

    it('should resolve video clip for response', async () => {
      // Arrange
      const request: SendMessageRequest = {
        tenantId: 'tenant-123',
        message: 'Hello',
      };
      const aiResponse: AIResponse = {
        message: 'Hi there!',
        clipTrigger: 'welcome',
      };
      mockProductContextBuilder.buildProductContext.mockResolvedValue(mockProductContext);
      vi.mocked(mockAIProvider.chat).mockResolvedValue(aiResponse);
      mockVideoClipResolver.resolveClip.mockResolvedValue({
        id: 'clip-welcome',
        triggerKey: 'welcome',
        url: '/clips/welcome.mp4',
      });

      // Act
      const result = await conversationService.processMessage(request);

      // Assert
      expect(mockVideoClipResolver.resolveClip).toHaveBeenCalledWith(aiResponse, 'tenant-123');
      expect(result.clipTrigger).toBe('welcome');
    });

    it('should include products when action is show_products', async () => {
      // Arrange
      const request: SendMessageRequest = {
        tenantId: 'tenant-123',
        message: 'Show me hats',
      };
      const aiResponse: AIResponse = {
        message: 'Here are some hats!',
        action: { type: 'show_products' },
        productIds: ['prod-1'],
      };
      mockProductContextBuilder.buildProductContext.mockResolvedValue(mockProductContext);
      vi.mocked(mockAIProvider.chat).mockResolvedValue(aiResponse);
      mockVideoClipResolver.resolveClip.mockResolvedValue(mockVideoClip);

      // Act
      const result = await conversationService.processMessage(request);

      // Assert
      expect(result.action).toEqual({
        type: 'show_products',
        productIds: ['prod-1'],
      });
      expect(result.products).toBeDefined();
      expect(result.products).toHaveLength(1);
      expect(result.products![0].id).toBe('prod-1');
    });

    it('should handle AI errors gracefully', async () => {
      // Arrange
      const request: SendMessageRequest = {
        tenantId: 'tenant-123',
        message: 'Hello',
      };
      mockProductContextBuilder.buildProductContext.mockResolvedValue(mockProductContext);
      vi.mocked(mockAIProvider.chat).mockRejectedValue(new Error('AI service unavailable'));
      mockVideoClipResolver.resolveClip.mockResolvedValue({
        id: 'clip-error',
        triggerKey: 'apologize',
        url: '/clips/apologize.mp4',
      });

      // Act
      const result = await conversationService.processMessage(request);

      // Assert
      expect(result.message).toContain('sorry');
      expect(result.clipTrigger).toBe('apologize');
    });

    it('should preserve conversation history in AI request', async () => {
      // Arrange
      const request: SendMessageRequest = {
        tenantId: 'tenant-123',
        message: 'Tell me more',
        conversationHistory: [
          { role: 'user', content: 'Hello' },
          { role: 'assistant', content: 'Hi! How can I help?' },
        ],
      };
      mockProductContextBuilder.buildProductContext.mockResolvedValue(mockProductContext);
      vi.mocked(mockAIProvider.chat).mockResolvedValue({
        message: 'Sure, what would you like to know?',
      });
      mockVideoClipResolver.resolveClip.mockResolvedValue(mockVideoClip);

      // Act
      await conversationService.processMessage(request);

      // Assert
      expect(mockAIProvider.chat).toHaveBeenCalledWith(
        expect.objectContaining({
          messages: [
            { role: 'user', content: 'Hello' },
            { role: 'assistant', content: 'Hi! How can I help?' },
            { role: 'user', content: 'Tell me more' },
          ],
        })
      );
    });

    it('should filter products by returned productIds', async () => {
      // Arrange
      const request: SendMessageRequest = {
        tenantId: 'tenant-123',
        message: 'Show me shirts',
      };
      const aiResponse: AIResponse = {
        message: 'Here are some shirts!',
        action: { type: 'show_products' },
        productIds: ['prod-2'], // Only the shirt
      };
      mockProductContextBuilder.buildProductContext.mockResolvedValue(mockProductContext);
      vi.mocked(mockAIProvider.chat).mockResolvedValue(aiResponse);
      mockVideoClipResolver.resolveClip.mockResolvedValue(mockVideoClip);

      // Act
      const result = await conversationService.processMessage(request);

      // Assert
      expect(result.products).toHaveLength(1);
      expect(result.products![0].id).toBe('prod-2');
      expect(result.products![0].title).toBe('Blue Shirt');
    });

    it('should handle response without action', async () => {
      // Arrange
      const request: SendMessageRequest = {
        tenantId: 'tenant-123',
        message: 'Just chatting',
      };
      const aiResponse: AIResponse = {
        message: 'Nice to chat with you!',
      };
      mockProductContextBuilder.buildProductContext.mockResolvedValue(mockProductContext);
      vi.mocked(mockAIProvider.chat).mockResolvedValue(aiResponse);
      mockVideoClipResolver.resolveClip.mockResolvedValue(mockVideoClip);

      // Act
      const result = await conversationService.processMessage(request);

      // Assert
      expect(result.message).toBe('Nice to chat with you!');
      expect(result.action).toBeUndefined();
      expect(result.products).toBeUndefined();
    });
  });
});
