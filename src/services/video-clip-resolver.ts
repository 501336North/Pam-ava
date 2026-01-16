/**
 * @fileoverview VideoClipResolver
 * Task 2.4: Map AI responses to video clips
 *
 * Resolves the appropriate video clip based on AI response content,
 * actions, or explicit clip triggers.
 */

import type { VideoClipRepository } from '@/repositories/interfaces';
import type { VideoClip } from '@/types';
import type { AIResponse } from '@/services/ai/types';

/**
 * Maps action types to their default clip trigger keys.
 */
const ACTION_TO_CLIP_MAP: Record<string, string> = {
  show_products: 'found_products',
  add_to_cart: 'added_to_cart',
  checkout: 'checkout',
};

/**
 * Default clip trigger for generic responses.
 */
const DEFAULT_TRIGGER = 'talking';

/**
 * Fallback clip trigger when the resolved clip is not found.
 */
const FALLBACK_TRIGGER = 'fallback';

/**
 * Resolves video clips for AI responses.
 */
export class VideoClipResolver {
  constructor(private readonly videoClipRepository: VideoClipRepository) {}

  /**
   * Resolve the appropriate video clip for an AI response.
   *
   * Resolution priority:
   * 1. Explicit clipTrigger in response
   * 2. Action-based mapping (show_products → found_products, etc.)
   * 3. Default 'talking' clip
   * 4. Fallback clip if primary not found
   *
   * @param response - The AI response
   * @param tenantId - The tenant's unique identifier
   * @returns The resolved video clip or null if not found
   */
  async resolveClip(response: AIResponse, tenantId: string): Promise<VideoClip | null> {
    // Determine the trigger key to look up
    let triggerKey: string;

    if (response.clipTrigger) {
      // Priority 1: Explicit clip trigger
      triggerKey = response.clipTrigger;
    } else if (response.action && ACTION_TO_CLIP_MAP[response.action.type]) {
      // Priority 2: Action-based mapping
      triggerKey = ACTION_TO_CLIP_MAP[response.action.type];
    } else {
      // Priority 3: Default trigger
      triggerKey = DEFAULT_TRIGGER;
    }

    // Try to find the clip
    let clip = await this.videoClipRepository.findByTriggerKey(tenantId, triggerKey);

    // If not found, try fallback
    if (!clip && triggerKey !== FALLBACK_TRIGGER) {
      clip = await this.videoClipRepository.findByTriggerKey(tenantId, FALLBACK_TRIGGER);
    }

    return clip;
  }
}
