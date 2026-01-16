/**
 * OpenRouter Provider Tests
 * Task 2.2: AIProviderAdapter
 *
 * Tests for the OpenRouter AI provider implementation.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { OpenRouterProvider } from '@/services/ai/openrouter';
import type { AIRequest, HttpClient } from '@/services/ai/types';

describe('OpenRouterProvider', () => {
  let mockHttpClient: HttpClient;
  let provider: OpenRouterProvider;

  const mockRequest: AIRequest = {
    messages: [
      { role: 'user', content: 'What products do you have?' },
    ],
    productContext: 'Product 1: Red Hat - $25\nProduct 2: Blue Shirt - $30',
    systemPrompt: 'You are a helpful sales assistant.',
  };

  const mockOpenRouterResponse = {
    choices: [
      {
        message: {
          content: JSON.stringify({
            message: 'I have some great products for you!',
            action: 'show_products',
            clipTrigger: 'found_products',
            productIds: ['prod-1', 'prod-2'],
          }),
        },
      },
    ],
  };

  beforeEach(() => {
    mockHttpClient = {
      post: vi.fn(),
    };

    provider = new OpenRouterProvider(
      {
        apiKey: 'test-api-key',
        model: 'openai/gpt-4o',
      },
      mockHttpClient
    );
  });

  describe('chat', () => {
    it('should format request correctly for OpenRouter API', async () => {
      // Arrange
      vi.mocked(mockHttpClient.post).mockResolvedValue(mockOpenRouterResponse);

      // Act
      await provider.chat(mockRequest);

      // Assert
      expect(mockHttpClient.post).toHaveBeenCalledWith(
        'https://openrouter.ai/api/v1/chat/completions',
        expect.objectContaining({
          model: 'openai/gpt-4o',
          messages: expect.arrayContaining([
            expect.objectContaining({ role: 'system' }),
            expect.objectContaining({ role: 'user', content: 'What products do you have?' }),
          ]),
        }),
        expect.objectContaining({
          'Authorization': 'Bearer test-api-key',
          'Content-Type': 'application/json',
        })
      );
    });

    it('should include product context in system message', async () => {
      // Arrange
      vi.mocked(mockHttpClient.post).mockResolvedValue(mockOpenRouterResponse);

      // Act
      await provider.chat(mockRequest);

      // Assert
      const callArgs = vi.mocked(mockHttpClient.post).mock.calls[0];
      const body = callArgs[1] as { messages: Array<{ role: string; content: string }> };
      const systemMessage = body.messages.find(m => m.role === 'system');
      expect(systemMessage?.content).toContain('Red Hat - $25');
      expect(systemMessage?.content).toContain('Blue Shirt - $30');
    });

    it('should parse response correctly', async () => {
      // Arrange
      vi.mocked(mockHttpClient.post).mockResolvedValue(mockOpenRouterResponse);

      // Act
      const result = await provider.chat(mockRequest);

      // Assert
      expect(result).toEqual({
        message: 'I have some great products for you!',
        action: 'show_products',
        clipTrigger: 'found_products',
        productIds: ['prod-1', 'prod-2'],
      });
    });

    it('should handle plain text response (non-JSON)', async () => {
      // Arrange
      const plainTextResponse = {
        choices: [
          {
            message: {
              content: 'Hello! How can I help you today?',
            },
          },
        ],
      };
      vi.mocked(mockHttpClient.post).mockResolvedValue(plainTextResponse);

      // Act
      const result = await provider.chat(mockRequest);

      // Assert
      expect(result.message).toBe('Hello! How can I help you today?');
      expect(result.action).toBeUndefined();
    });

    it('should use custom base URL when provided', async () => {
      // Arrange
      const customProvider = new OpenRouterProvider(
        {
          apiKey: 'test-key',
          model: 'gpt-4',
          baseUrl: 'https://custom.openrouter.ai/api',
        },
        mockHttpClient
      );
      vi.mocked(mockHttpClient.post).mockResolvedValue(mockOpenRouterResponse);

      // Act
      await customProvider.chat(mockRequest);

      // Assert
      expect(mockHttpClient.post).toHaveBeenCalledWith(
        'https://custom.openrouter.ai/api/v1/chat/completions',
        expect.anything(),
        expect.anything()
      );
    });

    it('should preserve conversation history in request', async () => {
      // Arrange
      const multiTurnRequest: AIRequest = {
        messages: [
          { role: 'user', content: 'Hello' },
          { role: 'assistant', content: 'Hi! How can I help you?' },
          { role: 'user', content: 'Show me hats' },
        ],
        productContext: '',
        systemPrompt: 'You are helpful.',
      };
      vi.mocked(mockHttpClient.post).mockResolvedValue(mockOpenRouterResponse);

      // Act
      await provider.chat(multiTurnRequest);

      // Assert
      const callArgs = vi.mocked(mockHttpClient.post).mock.calls[0];
      const body = callArgs[1] as { messages: Array<{ role: string; content: string }> };
      // System + 3 user/assistant messages
      const nonSystemMessages = body.messages.filter(m => m.role !== 'system');
      expect(nonSystemMessages).toHaveLength(3);
    });
  });
});
