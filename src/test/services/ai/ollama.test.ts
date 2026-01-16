/**
 * Ollama Provider Tests
 * Task 2.2: AIProviderAdapter
 *
 * Tests for the Ollama AI provider implementation.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { OllamaProvider } from '@/services/ai/ollama';
import type { AIRequest, HttpClient } from '@/services/ai/types';

describe('OllamaProvider', () => {
  let mockHttpClient: HttpClient;
  let provider: OllamaProvider;

  const mockRequest: AIRequest = {
    messages: [
      { role: 'user', content: 'What products do you have?' },
    ],
    productContext: 'Product 1: Red Hat - $25\nProduct 2: Blue Shirt - $30',
    systemPrompt: 'You are a helpful sales assistant.',
  };

  const mockOllamaResponse = {
    message: {
      content: JSON.stringify({
        message: 'Here are our products!',
        action: 'show_products',
        clipTrigger: 'found_products',
        productIds: ['prod-1', 'prod-2'],
      }),
    },
  };

  beforeEach(() => {
    mockHttpClient = {
      post: vi.fn(),
    };

    provider = new OllamaProvider(
      {
        baseUrl: 'http://localhost:11434',
        model: 'llama3',
      },
      mockHttpClient
    );
  });

  describe('chat', () => {
    it('should format request correctly for Ollama API', async () => {
      // Arrange
      vi.mocked(mockHttpClient.post).mockResolvedValue(mockOllamaResponse);

      // Act
      await provider.chat(mockRequest);

      // Assert
      expect(mockHttpClient.post).toHaveBeenCalledWith(
        'http://localhost:11434/api/chat',
        expect.objectContaining({
          model: 'llama3',
          messages: expect.arrayContaining([
            expect.objectContaining({ role: 'system' }),
            expect.objectContaining({ role: 'user', content: 'What products do you have?' }),
          ]),
          stream: false,
        }),
        expect.objectContaining({
          'Content-Type': 'application/json',
        })
      );
    });

    it('should include product context in system message', async () => {
      // Arrange
      vi.mocked(mockHttpClient.post).mockResolvedValue(mockOllamaResponse);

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
      vi.mocked(mockHttpClient.post).mockResolvedValue(mockOllamaResponse);

      // Act
      const result = await provider.chat(mockRequest);

      // Assert
      expect(result).toEqual({
        message: 'Here are our products!',
        action: 'show_products',
        clipTrigger: 'found_products',
        productIds: ['prod-1', 'prod-2'],
      });
    });

    it('should handle plain text response (non-JSON)', async () => {
      // Arrange
      const plainTextResponse = {
        message: {
          content: 'Hello! How can I help you today?',
        },
      };
      vi.mocked(mockHttpClient.post).mockResolvedValue(plainTextResponse);

      // Act
      const result = await provider.chat(mockRequest);

      // Assert
      expect(result.message).toBe('Hello! How can I help you today?');
      expect(result.action).toBeUndefined();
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
      vi.mocked(mockHttpClient.post).mockResolvedValue(mockOllamaResponse);

      // Act
      await provider.chat(multiTurnRequest);

      // Assert
      const callArgs = vi.mocked(mockHttpClient.post).mock.calls[0];
      const body = callArgs[1] as { messages: Array<{ role: string; content: string }> };
      // System + 3 user/assistant messages
      const nonSystemMessages = body.messages.filter(m => m.role !== 'system');
      expect(nonSystemMessages).toHaveLength(3);
    });

    it('should disable streaming for simpler response handling', async () => {
      // Arrange
      vi.mocked(mockHttpClient.post).mockResolvedValue(mockOllamaResponse);

      // Act
      await provider.chat(mockRequest);

      // Assert
      const callArgs = vi.mocked(mockHttpClient.post).mock.calls[0];
      const body = callArgs[1] as { stream: boolean };
      expect(body.stream).toBe(false);
    });
  });
});
