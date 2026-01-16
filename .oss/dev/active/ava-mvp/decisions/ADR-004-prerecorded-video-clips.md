# ADR-004: Pre-Recorded Video Clips for Avatar

**Date:** 2026-01-16
**Status:** Accepted
**Deciders:** Product Owner, Development Team

## Context

AVA features a video avatar that interacts with shoppers. We need to decide how the avatar's video content is generated.

**Options spectrum:**
1. Text-only (no video)
2. Static image with text
3. Pre-recorded video clips
4. Real-time AI-generated video (HeyGen, D-ID, etc.)

**MVP goal:** Validate conversational commerce, not avatar technology.

## Decision

Use **pre-recorded video clips** mapped to conversation triggers.

Each tenant uploads ~8-10 video clips for common scenarios:
- `welcome` - Greeting
- `thinking` - Processing/searching
- `found_products` - Showing recommendations
- `added_to_cart` - Confirming cart addition
- `checkout_prompt` - Encouraging checkout
- `help_shipping` - Shipping info
- `help_returns` - Returns policy
- `goodbye` - Closing
- `fallback` - Generic response

The VideoClipResolver selects which clip to play based on AI response actions.

## Consequences

### Positive
- No API costs for video generation
- Instant playback (no generation latency)
- Full control over avatar appearance and messaging
- Works offline once clips are loaded
- Predictable, consistent experience
- Simple to implement and debug

### Negative
- Limited to pre-defined scenarios
- Can't generate dynamic/personalized video content
- Requires actual video production (recording, editing)
- Avatar can't "say" specific product names or prices dynamically
- May feel less "intelligent" than real-time generation

### Neutral
- Clips can be upgraded to real-time generation later
- Storage abstraction allows cloud migration
- Need placeholder clips for development/testing

## Video Clip Strategy

### Recommended Clip Set (MVP)

| Trigger Key | Duration | Purpose |
|-------------|----------|---------|
| `welcome` | 5s | Initial greeting when conversation starts |
| `thinking` | 3s | Shown during AI processing (loopable) |
| `found_products` | 4s | "Here's what I found for you" |
| `product_highlight` | 4s | Enthusiasm about a specific product |
| `added_to_cart` | 3s | Confirmation of add-to-cart |
| `checkout_prompt` | 4s | Encouraging checkout completion |
| `help_shipping` | 4s | Shipping information response |
| `help_returns` | 4s | Returns policy response |
| `goodbye` | 3s | Friendly closing |
| `fallback` | 2s | Generic "let me think" (for edge cases) |

### Clip Selection Logic

```typescript
function resolveClip(response: AIResponse, state: ConversationState): string {
  // Explicit trigger from AI response takes priority
  if (response.clipTrigger) {
    return response.clipTrigger;
  }

  // Infer from action type
  if (response.action?.type === 'show_products') {
    return 'found_products';
  }
  if (response.action?.type === 'add_to_cart') {
    return 'added_to_cart';
  }
  if (response.action?.type === 'checkout') {
    return 'checkout_prompt';
  }

  // Default fallback
  return 'fallback';
}
```

## Alternatives Considered

### Alternative 1: Text-Only Chat
- Pros: Simplest, no video complexity
- Cons: Doesn't differentiate from standard chatbots, less engaging
- **Rejected:** Video avatar is core to the "virtual sales rep" experience

### Alternative 2: Static Avatar Image
- Pros: Simpler than video, still has visual presence
- Cons: Feels static/lifeless, doesn't convey emotion
- **Rejected:** Doesn't create the desired "human" interaction feel

### Alternative 3: Real-Time AI Video (HeyGen/D-ID)
- Pros: Dynamic content, avatar can "say" anything
- Cons:
  - API costs ($0.10-0.50 per generation)
  - 2-5 second latency per response
  - Quality can vary
  - Dependency on external service
- **Rejected for MVP:** Adds cost and complexity without validating core hypothesis

### Alternative 4: Hybrid (Pre-recorded + Real-time)
- Approach: Pre-recorded for common paths, real-time for personalized content
- Pros: Best of both worlds
- Cons: More complex, still has real-time costs/latency
- **Deferred:** Good upgrade path after MVP validation

## Storage Strategy

**MVP:** Local storage in `public/clips/` directory

**Future:** Abstract storage for cloud migration

```typescript
interface VideoStorage {
  getUrl(clipId: string): string;
  upload(file: File, clipId: string): Promise<string>;
}

// MVP
class LocalVideoStorage implements VideoStorage {
  getUrl(clipId: string): string {
    return `/clips/${this.tenantSlug}/${clipId}.mp4`;
  }
}

// Future
class S3VideoStorage implements VideoStorage { ... }
class CloudflareR2VideoStorage implements VideoStorage { ... }
```

## Migration Path to Real-Time Generation

If real-time generation is desired post-MVP:

1. Add `HeyGenProvider` or `DIDProvider` implementing `VideoGenerator` interface
2. VideoClipResolver checks if real-time is enabled for trigger
3. Generate video on-demand, cache for repeated requests
4. Fall back to pre-recorded clips on generation failure

## Related Decisions

- ADR-003: AI Provider Abstraction (AI response triggers clip selection)
