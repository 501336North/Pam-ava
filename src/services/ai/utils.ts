/**
 * @fileoverview AI Provider Utilities
 * Task 2.2: AIProviderAdapter
 *
 * Shared utilities for AI providers.
 */

import type { AIResponse } from './types';

/**
 * Builds the system message combining the base prompt with product context.
 */
export function buildSystemMessage(systemPrompt: string, productContext: string): string {
  if (!productContext) {
    return systemPrompt;
  }

  return `${systemPrompt}

## Available Products

${productContext}`;
}

/**
 * Parses AI response content, handling both JSON and plain text.
 */
export function parseAIResponse(content: string): AIResponse {
  // Try to parse as JSON first
  try {
    const parsed = JSON.parse(content);
    return {
      message: parsed.message || content,
      action: parsed.action,
      clipTrigger: parsed.clipTrigger,
      productIds: parsed.productIds,
    };
  } catch {
    // If not valid JSON, treat as plain text response
    return {
      message: content,
    };
  }
}
