/**
 * @fileoverview Domain Entity Types
 * Task 1.3: Core TypeScript Types for AVA MVP
 *
 * These types represent the core domain entities used throughout
 * the application for tenant management and video content.
 */

/**
 * A tenant represents a merchant using the AVA platform.
 */
export interface Tenant {
  /** Unique tenant identifier (UUID) */
  id: string;
  /** URL-friendly slug for the tenant */
  slug: string;
  /** Display name of the tenant/store */
  name: string;
  /** Optional custom welcome message for the avatar */
  welcomeMessage?: string | null;
}

/**
 * A video clip used by the AI avatar.
 */
export interface VideoClip {
  /** Unique clip identifier (UUID) */
  id: string;
  /** Tenant ID this clip belongs to */
  tenantId: string;
  /** Key used to trigger this clip based on conversation state */
  triggerKey: string;
  /** Human-readable label for the clip */
  label: string;
  /** Optional human-readable display name */
  displayName?: string | null;
  /** URL to the video file */
  url: string;
  /** Optional duration of the clip in milliseconds */
  durationMs?: number | null;
  /** Whether this is the default/fallback clip */
  isDefault?: boolean;
}

/**
 * Supported AI providers for the conversation service.
 * - 'openrouter' / 'OPENROUTER': Cloud-based AI via OpenRouter API
 * - 'ollama' / 'OLLAMA': Self-hosted AI via Ollama
 */
export type AIProvider = 'openrouter' | 'ollama' | 'OPENROUTER' | 'OLLAMA';

/**
 * AI configuration settings for a tenant.
 */
export interface TenantSettings {
  /** Unique settings identifier */
  id: string;
  /** The tenant this settings belongs to */
  tenantId: string;
  /** The AI provider to use */
  aiProvider: AIProvider;
  /** The specific AI model identifier */
  aiModel: string;
  /** API key for OpenRouter (null for Ollama) */
  aiApiKey: string | null;
  /** Base URL for Ollama (null for OpenRouter) */
  aiBaseUrl: string | null;
  /** System prompt for the AI */
  systemPrompt: string | null;
  /** Whether the tenant has configured an API key (for security, never expose the actual key) */
  hasApiKey?: boolean;
  /** Optional base URL for Ollama when using self-hosted AI */
  ollamaBaseUrl?: string | null;
}
