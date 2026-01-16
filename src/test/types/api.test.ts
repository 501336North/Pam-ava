/**
 * @fileoverview Tests for API and Domain types
 * Task 1.3: Core TypeScript Types
 *
 * These tests verify that all required types exist and have the correct structure.
 * Following TDD: Tests written FIRST, before implementation.
 */

import { describe, it, expect, expectTypeOf } from 'vitest';

// Import types that don't exist yet - this WILL FAIL (RED phase)
import type {
  MessageRole,
  ChatMessage,
  SendMessageRequest,
  ConversationActionType,
  ConversationAction,
  ProductSummary,
  ConversationResponse,
  AIErrorResponse,
} from '@/types/api';

import type {
  Tenant,
  VideoClip,
  AIProvider,
  TenantSettings,
} from '@/types/domain';

describe('API Types', () => {
  describe('MessageRole', () => {
    it('should accept "user" as a valid role', () => {
      const role: MessageRole = 'user';
      expect(role).toBe('user');
    });

    it('should accept "assistant" as a valid role', () => {
      const role: MessageRole = 'assistant';
      expect(role).toBe('assistant');
    });
  });

  describe('ChatMessage', () => {
    it('should have required role and content properties', () => {
      const message: ChatMessage = {
        role: 'user',
        content: 'Hello, I need help finding a product',
      };

      expect(message.role).toBe('user');
      expect(message.content).toBe('Hello, I need help finding a product');
    });

    it('should accept assistant role', () => {
      const message: ChatMessage = {
        role: 'assistant',
        content: 'How can I help you today?',
      };

      expect(message.role).toBe('assistant');
      expect(message.content).toBe('How can I help you today?');
    });
  });

  describe('SendMessageRequest', () => {
    it('should have required tenantId and message properties', () => {
      const request: SendMessageRequest = {
        tenantId: 'tenant-123',
        message: 'Show me your products',
      };

      expect(request.tenantId).toBe('tenant-123');
      expect(request.message).toBe('Show me your products');
    });

    it('should accept optional conversationHistory', () => {
      const request: SendMessageRequest = {
        tenantId: 'tenant-123',
        message: 'What about the red one?',
        conversationHistory: [
          { role: 'user', content: 'Show me products' },
          { role: 'assistant', content: 'Here are our products...' },
        ],
      };

      expect(request.conversationHistory).toHaveLength(2);
      expect(request.conversationHistory![0].role).toBe('user');
    });

    it('should work without conversationHistory', () => {
      const request: SendMessageRequest = {
        tenantId: 'tenant-456',
        message: 'Hello',
      };

      expect(request.conversationHistory).toBeUndefined();
    });
  });

  describe('ConversationActionType', () => {
    it('should accept "show_products" as a valid action type', () => {
      const actionType: ConversationActionType = 'show_products';
      expect(actionType).toBe('show_products');
    });

    it('should accept "add_to_cart" as a valid action type', () => {
      const actionType: ConversationActionType = 'add_to_cart';
      expect(actionType).toBe('add_to_cart');
    });

    it('should accept "checkout" as a valid action type', () => {
      const actionType: ConversationActionType = 'checkout';
      expect(actionType).toBe('checkout');
    });
  });

  describe('ConversationAction', () => {
    it('should have required type property', () => {
      const action: ConversationAction = {
        type: 'show_products',
      };

      expect(action.type).toBe('show_products');
    });

    it('should accept optional productIds', () => {
      const action: ConversationAction = {
        type: 'add_to_cart',
        productIds: ['product-1', 'product-2'],
      };

      expect(action.productIds).toHaveLength(2);
      expect(action.productIds![0]).toBe('product-1');
    });
  });

  describe('ProductSummary', () => {
    it('should have required id, title, and price properties', () => {
      const product: ProductSummary = {
        id: 'prod-123',
        title: 'Awesome T-Shirt',
        price: 29.99,
      };

      expect(product.id).toBe('prod-123');
      expect(product.title).toBe('Awesome T-Shirt');
      expect(product.price).toBe(29.99);
    });

    it('should accept all optional properties', () => {
      const product: ProductSummary = {
        id: 'prod-456',
        title: 'Premium Hoodie',
        description: 'A comfortable premium hoodie',
        price: 59.99,
        thumbnail: 'https://example.com/hoodie.jpg',
        variantId: 'variant-789',
      };

      expect(product.description).toBe('A comfortable premium hoodie');
      expect(product.thumbnail).toBe('https://example.com/hoodie.jpg');
      expect(product.variantId).toBe('variant-789');
    });
  });

  describe('ConversationResponse', () => {
    it('should have required message and clipTrigger properties', () => {
      const response: ConversationResponse = {
        message: 'Here are some products you might like!',
        clipTrigger: 'greeting',
      };

      expect(response.message).toBe('Here are some products you might like!');
      expect(response.clipTrigger).toBe('greeting');
    });

    it('should accept optional action and products', () => {
      const response: ConversationResponse = {
        message: 'I found these items for you',
        clipTrigger: 'show_products',
        action: {
          type: 'show_products',
          productIds: ['prod-1', 'prod-2'],
        },
        products: [
          { id: 'prod-1', title: 'Item 1', price: 19.99 },
          { id: 'prod-2', title: 'Item 2', price: 29.99 },
        ],
      };

      expect(response.action?.type).toBe('show_products');
      expect(response.products).toHaveLength(2);
    });
  });

  describe('AIErrorResponse', () => {
    it('should have required error, code, and clipTrigger properties', () => {
      const errorResponse: AIErrorResponse = {
        error: 'Failed to process request',
        code: 'AI_PROCESSING_ERROR',
        clipTrigger: 'error',
      };

      expect(errorResponse.error).toBe('Failed to process request');
      expect(errorResponse.code).toBe('AI_PROCESSING_ERROR');
      expect(errorResponse.clipTrigger).toBe('error');
    });
  });
});

describe('Domain Types', () => {
  describe('Tenant', () => {
    it('should have required id, slug, and name properties', () => {
      const tenant: Tenant = {
        id: 'tenant-123',
        slug: 'my-store',
        name: 'My Store',
      };

      expect(tenant.id).toBe('tenant-123');
      expect(tenant.slug).toBe('my-store');
      expect(tenant.name).toBe('My Store');
    });

    it('should accept optional welcomeMessage as string', () => {
      const tenant: Tenant = {
        id: 'tenant-456',
        slug: 'another-store',
        name: 'Another Store',
        welcomeMessage: 'Welcome to our store!',
      };

      expect(tenant.welcomeMessage).toBe('Welcome to our store!');
    });

    it('should accept welcomeMessage as null', () => {
      const tenant: Tenant = {
        id: 'tenant-789',
        slug: 'null-welcome-store',
        name: 'Null Welcome Store',
        welcomeMessage: null,
      };

      expect(tenant.welcomeMessage).toBeNull();
    });
  });

  describe('VideoClip', () => {
    it('should have required id, triggerKey, and url properties', () => {
      const clip: VideoClip = {
        id: 'clip-123',
        triggerKey: 'greeting',
        url: 'https://example.com/clips/greeting.mp4',
      };

      expect(clip.id).toBe('clip-123');
      expect(clip.triggerKey).toBe('greeting');
      expect(clip.url).toBe('https://example.com/clips/greeting.mp4');
    });

    it('should accept all optional properties', () => {
      const clip: VideoClip = {
        id: 'clip-456',
        triggerKey: 'farewell',
        displayName: 'Goodbye Clip',
        url: 'https://example.com/clips/farewell.mp4',
        durationMs: 5000,
      };

      expect(clip.displayName).toBe('Goodbye Clip');
      expect(clip.durationMs).toBe(5000);
    });

    it('should accept displayName and durationMs as null', () => {
      const clip: VideoClip = {
        id: 'clip-789',
        triggerKey: 'idle',
        displayName: null,
        url: 'https://example.com/clips/idle.mp4',
        durationMs: null,
      };

      expect(clip.displayName).toBeNull();
      expect(clip.durationMs).toBeNull();
    });
  });

  describe('AIProvider', () => {
    it('should accept "OPENROUTER" as a valid provider', () => {
      const provider: AIProvider = 'OPENROUTER';
      expect(provider).toBe('OPENROUTER');
    });

    it('should accept "OLLAMA" as a valid provider', () => {
      const provider: AIProvider = 'OLLAMA';
      expect(provider).toBe('OLLAMA');
    });
  });

  describe('TenantSettings', () => {
    it('should have required tenantId, aiProvider, and aiModel properties', () => {
      const settings: TenantSettings = {
        tenantId: 'tenant-123',
        aiProvider: 'OPENROUTER',
        aiModel: 'anthropic/claude-3-haiku',
      };

      expect(settings.tenantId).toBe('tenant-123');
      expect(settings.aiProvider).toBe('OPENROUTER');
      expect(settings.aiModel).toBe('anthropic/claude-3-haiku');
    });

    it('should accept optional hasApiKey', () => {
      const settings: TenantSettings = {
        tenantId: 'tenant-456',
        aiProvider: 'OPENROUTER',
        aiModel: 'openai/gpt-4o-mini',
        hasApiKey: true,
      };

      expect(settings.hasApiKey).toBe(true);
    });

    it('should accept optional ollamaBaseUrl', () => {
      const settings: TenantSettings = {
        tenantId: 'tenant-789',
        aiProvider: 'OLLAMA',
        aiModel: 'llama3.2',
        ollamaBaseUrl: 'http://localhost:11434',
      };

      expect(settings.ollamaBaseUrl).toBe('http://localhost:11434');
    });

    it('should accept ollamaBaseUrl as null', () => {
      const settings: TenantSettings = {
        tenantId: 'tenant-abc',
        aiProvider: 'OPENROUTER',
        aiModel: 'anthropic/claude-3-sonnet',
        ollamaBaseUrl: null,
      };

      expect(settings.ollamaBaseUrl).toBeNull();
    });
  });
});
