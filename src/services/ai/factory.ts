/**
 * @fileoverview AI Provider Factory
 * Task 2.2: AIProviderAdapter
 *
 * Factory function to create the appropriate AI provider based on tenant settings.
 */

import type { TenantSettings } from '@/types';
import type { AIProvider } from './types';
import { OpenRouterProvider } from './openrouter';
import { OllamaProvider } from './ollama';

const DEFAULT_OLLAMA_URL = 'http://localhost:11434';

/**
 * Creates an AI provider instance based on tenant settings.
 *
 * @param settings - The tenant's AI configuration
 * @param apiKey - The decrypted API key (required for OpenRouter)
 * @returns An AI provider instance
 * @throws Error if OpenRouter is selected but no API key is provided
 */
export function createAIProvider(settings: TenantSettings, apiKey?: string): AIProvider {
  switch (settings.aiProvider) {
    case 'OPENROUTER':
      if (!apiKey) {
        throw new Error('API key required for OpenRouter');
      }
      return new OpenRouterProvider({
        apiKey,
        model: settings.aiModel,
      });

    case 'OLLAMA':
      return new OllamaProvider({
        baseUrl: settings.ollamaBaseUrl || DEFAULT_OLLAMA_URL,
        model: settings.aiModel,
      });

    default:
      throw new Error(`Unknown AI provider: ${settings.aiProvider}`);
  }
}
