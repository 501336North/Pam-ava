/**
 * AI Provider Error Handling Tests
 * Task 2.2: AIProviderAdapter
 *
 * Tests for error handling and fallback behavior.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { OpenRouterProvider } from '@/services/ai/openrouter';
import { OllamaProvider } from '@/services/ai/ollama';
import { FALLBACK_RESPONSE, type AIRequest, type HttpClient } from '@/services/ai/types';

describe('AI Provider Error Handling', () => {
  let mockHttpClient: HttpClient;

  const mockRequest: AIRequest = {
    messages: [{ role: 'user', content: 'Hello' }],
    productContext: '',
    systemPrompt: 'You are helpful.',
  };

  beforeEach(() => {
    mockHttpClient = {
      post: vi.fn(),
    };
  });

  describe('OpenRouterProvider', () => {
    it('should return fallback response on API timeout', async () => {
      // Arrange
      const provider = new OpenRouterProvider(
        { apiKey: 'test', model: 'gpt-4' },
        mockHttpClient
      );
      vi.mocked(mockHttpClient.post).mockRejectedValue(new Error('Request timeout'));

      // Act
      const result = await provider.chat(mockRequest);

      // Assert
      expect(result).toEqual(FALLBACK_RESPONSE);
    });

    it('should return fallback response on network error', async () => {
      // Arrange
      const provider = new OpenRouterProvider(
        { apiKey: 'test', model: 'gpt-4' },
        mockHttpClient
      );
      vi.mocked(mockHttpClient.post).mockRejectedValue(new Error('Network error'));

      // Act
      const result = await provider.chat(mockRequest);

      // Assert
      expect(result).toEqual(FALLBACK_RESPONSE);
    });

    it('should return fallback response on malformed JSON', async () => {
      // Arrange
      const provider = new OpenRouterProvider(
        { apiKey: 'test', model: 'gpt-4' },
        mockHttpClient
      );
      vi.mocked(mockHttpClient.post).mockResolvedValue({
        choices: [{ message: { content: '{invalid json' } }],
      });

      // Act
      const result = await provider.chat(mockRequest);

      // Assert - should treat as plain text, not error
      expect(result.message).toBe('{invalid json');
    });

    it('should return fallback response on empty response', async () => {
      // Arrange
      const provider = new OpenRouterProvider(
        { apiKey: 'test', model: 'gpt-4' },
        mockHttpClient
      );
      vi.mocked(mockHttpClient.post).mockResolvedValue({
        choices: [],
      });

      // Act
      const result = await provider.chat(mockRequest);

      // Assert
      expect(result).toEqual(FALLBACK_RESPONSE);
    });
  });

  describe('OllamaProvider', () => {
    it('should return fallback response on API timeout', async () => {
      // Arrange
      const provider = new OllamaProvider(
        { baseUrl: 'http://localhost:11434', model: 'llama3' },
        mockHttpClient
      );
      vi.mocked(mockHttpClient.post).mockRejectedValue(new Error('Request timeout'));

      // Act
      const result = await provider.chat(mockRequest);

      // Assert
      expect(result).toEqual(FALLBACK_RESPONSE);
    });

    it('should return fallback response on connection refused', async () => {
      // Arrange
      const provider = new OllamaProvider(
        { baseUrl: 'http://localhost:11434', model: 'llama3' },
        mockHttpClient
      );
      vi.mocked(mockHttpClient.post).mockRejectedValue(new Error('ECONNREFUSED'));

      // Act
      const result = await provider.chat(mockRequest);

      // Assert
      expect(result).toEqual(FALLBACK_RESPONSE);
    });

    it('should return fallback response on missing message in response', async () => {
      // Arrange
      const provider = new OllamaProvider(
        { baseUrl: 'http://localhost:11434', model: 'llama3' },
        mockHttpClient
      );
      vi.mocked(mockHttpClient.post).mockResolvedValue({});

      // Act
      const result = await provider.chat(mockRequest);

      // Assert
      expect(result).toEqual(FALLBACK_RESPONSE);
    });
  });
});
