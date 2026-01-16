# ADR-003: AI Provider Abstraction (OpenRouter + Ollama)

**Date:** 2026-01-16
**Status:** Accepted
**Deciders:** Product Owner, Development Team

## Context

AVA's core value proposition is AI-powered conversational commerce. We need to choose how to integrate AI capabilities.

**Requirements:**
- Support multiple AI models (GPT-4, Claude, Llama, etc.)
- Allow self-hosted options for cost-conscious or privacy-focused users
- Avoid vendor lock-in
- Keep implementation simple for MVP

## Decision

Support two AI providers behind a common abstraction:

1. **OpenRouter** - Access to 100+ models via single API (GPT-4, Claude, Gemini, Mistral, etc.)
2. **Ollama** - Self-hosted open-source models (Llama, Mistral, etc.)

```typescript
interface AIProvider {
  chat(messages: Message[], context: ProductContext): Promise<AIResponse>;
}

class OpenRouterProvider implements AIProvider { ... }
class OllamaProvider implements AIProvider { ... }
```

Tenant settings determine which provider and model to use.

## Consequences

### Positive
- Maximum model flexibility (100+ models via OpenRouter alone)
- Self-hosted option for privacy/cost control
- Easy to add new providers (Anthropic direct, OpenAI direct, etc.)
- Tenant-configurable - each store can choose their preferred model
- OpenRouter handles API key management for multiple providers

### Negative
- OpenRouter adds a proxy layer (slight latency)
- Need to handle two different API patterns
- Ollama requires user to run their own infrastructure
- Model behavior varies - prompts may need tuning per model

### Neutral
- Default to OpenRouter with GPT-4o for best results
- Ollama primarily for development/testing or self-hosted production

## Alternatives Considered

### Alternative 1: OpenAI Only
- Pros: Simplest, best model quality, most documentation
- Cons: Vendor lock-in, no self-hosted option, single point of failure
- **Rejected:** Too limiting for white-label vision

### Alternative 2: Direct Integrations (OpenAI, Anthropic, etc.)
- Pros: No proxy overhead, direct relationship with providers
- Cons: Multiple API implementations, key management per provider
- **Rejected:** OpenRouter provides this with single integration

### Alternative 3: LangChain Abstraction
- Pros: Rich ecosystem, many providers supported
- Cons: Heavy dependency, overkill for our use case, learning curve
- **Rejected:** Simple provider pattern is sufficient for MVP

## Implementation Notes

### OpenRouter Integration

```typescript
class OpenRouterProvider implements AIProvider {
  async chat(messages: Message[], context: ProductContext): Promise<AIResponse> {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: this.model, // e.g., 'openai/gpt-4o'
        messages: this.buildMessages(messages, context),
      }),
    });
    return this.parseResponse(response);
  }
}
```

### Ollama Integration

```typescript
class OllamaProvider implements AIProvider {
  async chat(messages: Message[], context: ProductContext): Promise<AIResponse> {
    const response = await fetch(`${this.baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: this.model, // e.g., 'llama3'
        messages: this.buildMessages(messages, context),
        stream: false,
      }),
    });
    return this.parseResponse(response);
  }
}
```

### Provider Factory

```typescript
function createAIProvider(settings: TenantSettings): AIProvider {
  switch (settings.aiProvider) {
    case 'OPENROUTER':
      return new OpenRouterProvider(settings.aiApiKey, settings.aiModel);
    case 'OLLAMA':
      return new OllamaProvider(settings.ollamaBaseUrl, settings.aiModel);
    default:
      throw new Error(`Unknown AI provider: ${settings.aiProvider}`);
  }
}
```

## Future Considerations

- Add direct Anthropic/OpenAI integrations if OpenRouter pricing is prohibitive
- Support for RAG/embeddings would need additional abstraction
- Streaming responses for better UX (Phase 2)

## Related Decisions

- ADR-002: Database Separation (TenantSettings stores provider config)
