/**
 * @fileoverview AI Provider Types
 * Task 2.2: AIProviderAdapter types and interfaces
 *
 * Defines the contract for AI providers and conversation types.
 */

import type { ChatMessage, ConversationAction } from '@/types';

/**
 * Request to the AI provider.
 */
export interface AIRequest {
  /** The conversation history including the current message */
  messages: ChatMessage[];
  /** Product context formatted for AI consumption */
  productContext: string;
  /** System prompt for the AI */
  systemPrompt: string;
}

/**
 * Raw response from the AI provider (parsed from JSON).
 */
export interface AIResponse {
  /** The AI's text response to show the user */
  message: string;
  /** Action the frontend should take */
  action?: ConversationAction;
  /** Trigger key for video clip selection */
  clipTrigger?: string;
  /** Product IDs to display (when action is show_products) */
  productIds?: string[];
}

/**
 * Configuration for OpenRouter provider.
 */
export interface OpenRouterConfig {
  apiKey: string;
  model: string;
  baseUrl?: string;
}

/**
 * Configuration for Ollama provider.
 */
export interface OllamaConfig {
  baseUrl: string;
  model: string;
}

/**
 * Interface that all AI providers must implement.
 */
export interface AIProvider {
  /**
   * Send a chat request to the AI provider.
   * @param request - The AI request containing messages and context
   * @returns The AI response
   */
  chat(request: AIRequest): Promise<AIResponse>;
}

/**
 * HTTP client interface for dependency injection in tests.
 */
export interface HttpClient {
  post<T>(url: string, body: unknown, headers?: Record<string, string>): Promise<T>;
}

/**
 * Default timeout for AI requests in milliseconds.
 */
export const AI_REQUEST_TIMEOUT = 30000;

/**
 * Fallback response when AI fails.
 */
export const FALLBACK_RESPONSE: AIResponse = {
  message: "I'm sorry, I'm having trouble processing your request right now. Could you please try again?",
  action: undefined,
  clipTrigger: 'apologize',
};
