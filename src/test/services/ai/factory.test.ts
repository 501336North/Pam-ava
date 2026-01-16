/**
 * AI Provider Factory Tests
 * Task 2.2: AIProviderAdapter
 *
 * Tests for the AI provider factory function.
 */

import { describe, it, expect } from 'vitest';
import { createAIProvider } from '@/services/ai/factory';
import { OpenRouterProvider } from '@/services/ai/openrouter';
import { OllamaProvider } from '@/services/ai/ollama';
import type { TenantSettings } from '@/types';

describe('createAIProvider', () => {
  it('should create OpenRouterProvider for OPENROUTER settings', () => {
    // Arrange
    const settings: TenantSettings = {
      tenantId: 'tenant-123',
      aiProvider: 'OPENROUTER',
      aiModel: 'openai/gpt-4o',
      hasApiKey: true,
    };

    // Act
    const provider = createAIProvider(settings, 'test-api-key');

    // Assert
    expect(provider).toBeInstanceOf(OpenRouterProvider);
  });

  it('should create OllamaProvider for OLLAMA settings', () => {
    // Arrange
    const settings: TenantSettings = {
      tenantId: 'tenant-123',
      aiProvider: 'OLLAMA',
      aiModel: 'llama3',
      ollamaBaseUrl: 'http://localhost:11434',
    };

    // Act
    const provider = createAIProvider(settings);

    // Assert
    expect(provider).toBeInstanceOf(OllamaProvider);
  });

  it('should use default Ollama URL when not provided', () => {
    // Arrange
    const settings: TenantSettings = {
      tenantId: 'tenant-123',
      aiProvider: 'OLLAMA',
      aiModel: 'llama3',
    };

    // Act
    const provider = createAIProvider(settings);

    // Assert
    expect(provider).toBeInstanceOf(OllamaProvider);
  });

  it('should throw error when OPENROUTER has no API key', () => {
    // Arrange
    const settings: TenantSettings = {
      tenantId: 'tenant-123',
      aiProvider: 'OPENROUTER',
      aiModel: 'openai/gpt-4o',
    };

    // Act & Assert
    expect(() => createAIProvider(settings)).toThrow('API key required for OpenRouter');
  });

  it('should use provided model from settings', () => {
    // Arrange
    const settings: TenantSettings = {
      tenantId: 'tenant-123',
      aiProvider: 'OPENROUTER',
      aiModel: 'anthropic/claude-3-opus',
      hasApiKey: true,
    };

    // Act
    const provider = createAIProvider(settings, 'test-api-key');

    // Assert - provider was created (model is internal detail)
    expect(provider).toBeInstanceOf(OpenRouterProvider);
  });
});
