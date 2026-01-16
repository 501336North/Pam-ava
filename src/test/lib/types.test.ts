/**
 * Type Helper Tests
 * Tests for AVA type utilities
 */

import { describe, it, expect } from 'vitest';
import { AIProvider, isValidAIProvider } from '@/lib/types';

describe('AIProvider', () => {
  it('should have OPENROUTER constant', () => {
    expect(AIProvider.OPENROUTER).toBe('OPENROUTER');
  });

  it('should have OLLAMA constant', () => {
    expect(AIProvider.OLLAMA).toBe('OLLAMA');
  });
});

describe('isValidAIProvider', () => {
  it('should return true for valid providers', () => {
    expect(isValidAIProvider('OPENROUTER')).toBe(true);
    expect(isValidAIProvider('OLLAMA')).toBe(true);
  });

  it('should return false for invalid providers', () => {
    expect(isValidAIProvider('INVALID')).toBe(false);
    expect(isValidAIProvider('openrouter')).toBe(false); // case-sensitive
    expect(isValidAIProvider('')).toBe(false);
    expect(isValidAIProvider('OpenRouter')).toBe(false);
  });
});
