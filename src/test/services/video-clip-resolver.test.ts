/**
 * VideoClipResolver Tests
 * Task 2.4: VideoClipResolver
 *
 * Tests for mapping AI responses to video clips.
 * Uses mocked VideoClipRepository following London-style TDD.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { VideoClipResolver } from '@/services/video-clip-resolver';
import type { VideoClipRepository } from '@/repositories/interfaces';
import type { VideoClip } from '@/types';
import type { AIResponse } from '@/services/ai/types';

describe('VideoClipResolver', () => {
  let mockVideoClipRepository: VideoClipRepository;
  let resolver: VideoClipResolver;

  const mockClips: Record<string, VideoClip> = {
    welcome: {
      id: 'clip-1',
      tenantId: 'tenant-123',
      triggerKey: 'welcome',
      label: 'Welcome',
      displayName: 'Welcome',
      url: '/clips/welcome.mp4',
      durationMs: 5000,
    },
    found_products: {
      id: 'clip-2',
      tenantId: 'tenant-123',
      triggerKey: 'found_products',
      label: 'Found Products',
      displayName: 'Found Products',
      url: '/clips/found_products.mp4',
      durationMs: 4000,
    },
    added_to_cart: {
      id: 'clip-3',
      tenantId: 'tenant-123',
      triggerKey: 'added_to_cart',
      label: 'Added to Cart',
      displayName: 'Added to Cart',
      url: '/clips/added_to_cart.mp4',
      durationMs: 3000,
    },
    thinking: {
      id: 'clip-4',
      tenantId: 'tenant-123',
      triggerKey: 'thinking',
      label: 'Thinking',
      displayName: 'Thinking',
      url: '/clips/thinking.mp4',
      durationMs: 2000,
    },
    apologize: {
      id: 'clip-5',
      tenantId: 'tenant-123',
      triggerKey: 'apologize',
      label: 'Apologize',
      displayName: 'Apologize',
      url: '/clips/apologize.mp4',
      durationMs: 3500,
    },
    fallback: {
      id: 'clip-6',
      tenantId: 'tenant-123',
      triggerKey: 'fallback',
      label: 'Fallback',
      displayName: 'Fallback',
      url: '/clips/fallback.mp4',
      durationMs: 3000,
    },
  };

  beforeEach(() => {
    mockVideoClipRepository = {
      findByTenantId: vi.fn(),
      findByTriggerKey: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    };

    resolver = new VideoClipResolver(mockVideoClipRepository);
  });

  describe('resolveClip', () => {
    it('should return explicit clipTrigger from response', async () => {
      // Arrange
      const response: AIResponse = {
        message: 'Hello!',
        clipTrigger: 'welcome',
      };
      vi.mocked(mockVideoClipRepository.findByTriggerKey).mockResolvedValue(mockClips.welcome);

      // Act
      const result = await resolver.resolveClip(response, 'tenant-123');

      // Assert
      expect(result).toEqual(mockClips.welcome);
      expect(mockVideoClipRepository.findByTriggerKey).toHaveBeenCalledWith(
        'tenant-123',
        'welcome'
      );
    });

    it('should map show_products action to found_products', async () => {
      // Arrange
      const response: AIResponse = {
        message: 'Here are some products!',
        action: { type: 'show_products' },
        productIds: ['prod-1'],
      };
      vi.mocked(mockVideoClipRepository.findByTriggerKey).mockResolvedValue(
        mockClips.found_products
      );

      // Act
      const result = await resolver.resolveClip(response, 'tenant-123');

      // Assert
      expect(result).toEqual(mockClips.found_products);
      expect(mockVideoClipRepository.findByTriggerKey).toHaveBeenCalledWith(
        'tenant-123',
        'found_products'
      );
    });

    it('should map add_to_cart action to added_to_cart', async () => {
      // Arrange
      const response: AIResponse = {
        message: 'Added to your cart!',
        action: { type: 'add_to_cart' },
        productIds: ['prod-1'],
      };
      vi.mocked(mockVideoClipRepository.findByTriggerKey).mockResolvedValue(
        mockClips.added_to_cart
      );

      // Act
      const result = await resolver.resolveClip(response, 'tenant-123');

      // Assert
      expect(result).toEqual(mockClips.added_to_cart);
      expect(mockVideoClipRepository.findByTriggerKey).toHaveBeenCalledWith(
        'tenant-123',
        'added_to_cart'
      );
    });

    it('should return fallback for unknown triggers', async () => {
      // Arrange
      const response: AIResponse = {
        message: 'Some generic response',
        clipTrigger: 'unknown_trigger',
      };
      vi.mocked(mockVideoClipRepository.findByTriggerKey)
        .mockResolvedValueOnce(null) // unknown_trigger not found
        .mockResolvedValueOnce(mockClips.fallback); // fallback found

      // Act
      const result = await resolver.resolveClip(response, 'tenant-123');

      // Assert
      expect(result).toEqual(mockClips.fallback);
    });

    it('should handle missing clips gracefully', async () => {
      // Arrange
      const response: AIResponse = {
        message: 'Hello',
        clipTrigger: 'nonexistent',
      };
      vi.mocked(mockVideoClipRepository.findByTriggerKey).mockResolvedValue(null);

      // Act
      const result = await resolver.resolveClip(response, 'tenant-123');

      // Assert
      expect(result).toBeNull();
    });

    it('should prioritize explicit clipTrigger over action', async () => {
      // Arrange
      const response: AIResponse = {
        message: 'Custom response',
        action: { type: 'show_products' },
        clipTrigger: 'thinking', // explicit trigger should take precedence
      };
      vi.mocked(mockVideoClipRepository.findByTriggerKey).mockResolvedValue(mockClips.thinking);

      // Act
      const result = await resolver.resolveClip(response, 'tenant-123');

      // Assert
      expect(result).toEqual(mockClips.thinking);
      expect(mockVideoClipRepository.findByTriggerKey).toHaveBeenCalledWith(
        'tenant-123',
        'thinking'
      );
    });

    it('should return thinking clip for response without explicit trigger or action', async () => {
      // Arrange
      const response: AIResponse = {
        message: 'Just a normal response',
      };
      vi.mocked(mockVideoClipRepository.findByTriggerKey).mockResolvedValue(mockClips.thinking);

      // Act
      const result = await resolver.resolveClip(response, 'tenant-123');

      // Assert
      expect(mockVideoClipRepository.findByTriggerKey).toHaveBeenCalledWith(
        'tenant-123',
        'talking'
      );
    });

    it('should handle checkout action', async () => {
      // Arrange
      const response: AIResponse = {
        message: 'Let me take you to checkout!',
        action: { type: 'checkout' },
      };
      vi.mocked(mockVideoClipRepository.findByTriggerKey).mockResolvedValue({
        id: 'clip-checkout',
        tenantId: 'tenant-123',
        triggerKey: 'checkout',
        label: 'Checkout',
        url: '/clips/checkout.mp4',
      });

      // Act
      const result = await resolver.resolveClip(response, 'tenant-123');

      // Assert
      expect(mockVideoClipRepository.findByTriggerKey).toHaveBeenCalledWith(
        'tenant-123',
        'checkout'
      );
    });
  });
});
