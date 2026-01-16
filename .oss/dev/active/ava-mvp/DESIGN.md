# Feature: AVA (AI Virtual Sales Agent) - MVP

## Problem

Traditional e-commerce relies on users browsing catalogs, filtering, and self-selecting products. This works for users who know what they want, but fails for:
- Users who need guidance (like they'd get from an in-store sales rep)
- Brands wanting to tell a story or build relationship during the sale
- Higher-touch products that benefit from consultation

## Solution

AVA (AI Virtual Sales Agent) replaces the browse-and-filter model with conversation-driven commerce. A video avatar engages users in dialogue, understands their needs, recommends products, and guides them to checkout - replicating the in-store sales experience online.

## MVP Validation Goals

1. **Conversational commerce works** - Users engage with chat-based shopping
2. **AI recommendations convert** - Dialogue leads to relevant product suggestions
3. **Technical feasibility** - The stack (Medusa + AI + video) integrates cleanly
4. **Multi-tenant ready** - Architecture supports future white-label scaling

## Approach

### Stack Overview

| Layer | Technology | Notes |
|-------|------------|-------|
| Frontend | Next.js | App router, React 18+ |
| Backend | Medusa.js | E-commerce engine (products, cart, checkout) |
| Database | PostgreSQL | Medusa default, hosted on Render |
| Cache | Redis | Medusa sessions, cart state |
| AI | OpenRouter + Ollama | Abstracted provider, model-agnostic |
| Payments | Stripe (test mode) | Medusa's Stripe plugin |
| Deployment | Render | All services in one platform |

### Multi-Tenant Architecture

- Query param `?store={tenant_id}` for MVP routing
- All data tenant-scoped in DB
- Designed for subdomain/custom domain upgrade later

```
┌─────────────────────────────────────────────────┐
│  ava.com?store=acme                             │
├─────────────────────────────────────────────────┤
│  Tenant Resolution (query param → tenant config)│
├─────────────────────────────────────────────────┤
│  Tenant Context                                 │
│  ├── Products (filtered by tenant)             │
│  ├── Video clips (tenant's avatar assets)      │
│  ├── Brand config (name, colors - future)      │
│  └── AI context (products loaded per tenant)   │
└─────────────────────────────────────────────────┘
```

### Video Avatar Strategy

- **Pre-recorded clips** for MVP (not real-time generation)
- Local storage for MVP, abstracted for cloud migration later
- Recommended minimum clip set (8-10 clips):

| Clip ID | Scenario | When Triggered |
|---------|----------|----------------|
| `welcome` | Intro greeting | Conversation start |
| `thinking` | "Let me check..." filler | During AI/product lookup |
| `found_products` | "I found some options" | Before showing recommendations |
| `product_highlight` | Enthusiasm about product | User asks about item |
| `added_to_cart` | Confirmation | After add-to-cart action |
| `checkout_prompt` | "Ready to checkout?" | Cart has items, conversation lulls |
| `help_shipping` | Shipping info | Shipping question detected |
| `help_returns` | Returns policy | Returns question detected |
| `goodbye` | Friendly closing | User ends conversation |
| `fallback` | "Let me think..." | AI unsure / edge cases |

## Components

### Frontend Components

| Component | Responsibility |
|-----------|----------------|
| `ConversationPage` | Main page layout - video player + chat area |
| `VideoAvatar` | Plays pre-recorded clips based on trigger events |
| `ChatInterface` | Message list, input field, typing indicators |
| `ProductCard` | Displays recommended product with "Add to Cart" |
| `CartDrawer` | Shows current cart, link to checkout |
| `TenantProvider` | React context for tenant config/data |

### Backend Services

| Service | Responsibility |
|---------|----------------|
| `TenantService` | Resolve tenant from query param, load config |
| `ConversationService` | Manage chat state, call AI provider |
| `AIProviderAdapter` | Abstract OpenRouter/Ollama behind common interface |
| `ProductContextBuilder` | Load tenant products into AI-friendly format |
| `VideoClipResolver` | Map conversation events → video clip IDs |
| `MedusaClient` | Products, cart, checkout operations |

### Data Flow

```
User Message
    ↓
ConversationService
    ↓
ProductContextBuilder (loads tenant products)
    ↓
AIProviderAdapter (OpenRouter or Ollama)
    ↓
AI Response (text + optional actions)
    ↓
VideoClipResolver (select clip to play)
    ↓
Frontend renders: video + message + product cards
```

## Data Model

### Core Entities (beyond Medusa defaults)

```
Tenant
├── id (uuid)
├── slug (unique, used in ?store=)
├── name
├── created_at
└── updated_at

VideoClip
├── id (uuid)
├── tenant_id (FK → Tenant)
├── trigger_key (e.g., "welcome", "thinking", "added_to_cart")
├── file_path (local path for MVP, URL later)
├── display_name
├── duration_ms
└── created_at

TenantSettings
├── id (uuid)
├── tenant_id (FK → Tenant)
├── ai_provider ("openrouter" | "ollama")
├── ai_model (e.g., "gpt-4o", "llama3")
├── ai_api_key (encrypted, for OpenRouter)
└── ollama_base_url (for self-hosted)
```

### Medusa Extensions

- **Products**: Use Medusa's native product model, add `tenant_id` metadata field for filtering
- **Cart/Orders**: Standard Medusa, tenant inferred from product

### Session Storage (localStorage)

```typescript
interface ConversationSession {
  tenantId: string;
  messages: Message[];
  cartId: string | null;
  startedAt: string;
}
```

## Conversation Flow

### States

```
START → GREETING → DISCOVERY → RECOMMENDATION → CART → CHECKOUT
  ↑__________|_________|____________|___________|
              (user can loop back anytime)
```

| State | Avatar Clip | AI Behavior |
|-------|-------------|-------------|
| START | `welcome` | Greet user, ask what they're looking for |
| DISCOVERY | `thinking` | Ask clarifying questions about needs |
| RECOMMENDATION | `found_products` | Present 1-3 matching products |
| CART | `added_to_cart` | Confirm addition, ask if anything else |
| CHECKOUT | `checkout_prompt` | Encourage completing purchase |

### AI Provider Abstraction

```typescript
interface AIProvider {
  chat(messages: Message[], context: ProductContext): Promise<AIResponse>;
}

interface AIResponse {
  message: string;
  action?: {
    type: "show_products" | "add_to_cart" | "checkout";
    productIds?: string[];
  };
  clipTrigger?: string;
}
```

### AI Product Knowledge

- Pre-loaded context for MVP (all tenant products in system prompt)
- Abstracted for future RAG/embeddings upgrade

## UI Layout

```
┌─────────────────────────────────────────────┐
│  [Brand Logo]              [Cart Icon (3)]  │  ← Header
├─────────────────────────────────────────────┤
│                                             │
│         ┌─────────────────────┐             │
│         │                     │             │
│         │    VIDEO AVATAR     │             │  ← 40% of viewport
│         │    (16:9 player)    │             │
│         │                     │             │
│         └─────────────────────┘             │
│                                             │
├─────────────────────────────────────────────┤
│  ┌─────────────────────────────────────┐    │
│  │ AVA: Hi! Welcome to [Brand]...      │    │
│  │                                     │    │
│  │ USER: I'm looking for a gift        │    │  ← Chat messages
│  │                                     │    │     (scrollable)
│  │ AVA: Great! Let me show you...      │    │
│  │ ┌────────┐ ┌────────┐               │    │
│  │ │Product │ │Product │  ← cards      │    │
│  │ └────────┘ └────────┘               │    │
│  └─────────────────────────────────────┘    │
├─────────────────────────────────────────────┤
│  [Type your message...           ] [Send]   │  ← Input
└─────────────────────────────────────────────┘
```

- Video dominant layout (40% viewport)
- Chat messages scrollable with inline product cards
- Mobile responsive: video stacks above chat

## Admin Strategy

- **Medusa Admin**: Product management (CRUD products, categories, inventory)
- **Custom Admin Page**: Video clip configuration, tenant settings, AI provider config

## Success Criteria

- [ ] User lands on `?store=demo`, sees video avatar greeting
- [ ] User can have multi-turn conversation about product needs
- [ ] AI recommends relevant products from catalog based on dialogue
- [ ] User can add recommended products to cart from chat
- [ ] User can proceed to Medusa checkout and complete test purchase
- [ ] Different `?store=` values load different tenant products
- [ ] Admin can manage products via Medusa Admin
- [ ] Admin can configure video clips via custom admin page
- [ ] All core flows have passing tests

## TDD Test Plan

### First Tests to Write

1. **Tenant resolution** - Given `?store=acme`, returns correct tenant config
2. **AI provider adapter** - OpenRouter and Ollama return consistent response format
3. **Product context builder** - Loads tenant products into AI-friendly format
4. **Clip resolver** - Maps AI response actions to correct video clip IDs
5. **Conversation service** - Processes user message, returns AI response with action
6. **Cart integration** - "Add to Cart" action creates/updates Medusa cart
7. **E2E: Happy path** - User starts conversation → gets recommendation → adds to cart → reaches checkout

### Test Tools

| Layer | Test Type | Tools |
|-------|-----------|-------|
| AI Provider | Unit tests | Vitest, mocked API responses |
| Conversation Service | Unit tests | Vitest, mocked AI provider |
| Video Clip Resolver | Unit tests | Vitest |
| Tenant Resolution | Integration tests | Vitest + test DB |
| Medusa Integration | Integration tests | Medusa test utils |
| Full Conversation Flow | E2E tests | Playwright |

## Out of Scope

| Feature | Why Not |
|---------|---------|
| Real-time avatar generation | Complexity/cost - validate with pre-recorded first |
| User accounts/auth | Session-based is enough for MVP validation |
| Custom domains/subdomains | Query param proves multi-tenancy |
| WhatsApp/kiosk integration | Post-MVP, listed in long-term vision |
| Analytics dashboard | Manual observation for MVP validation |
| Custom brand styling per tenant | Single theme for MVP |
| RAG/embeddings for products | Pre-loaded context works for small catalog |
| Multiple AI personalities | Single friendly persona for MVP |

## Future Considerations (Post-MVP)

- Upgrade to subdomain/custom domain routing
- Real-time avatar generation (HeyGen/D-ID) for dynamic responses
- RAG/embeddings for large product catalogs
- Per-tenant brand styling and AI personality
- WhatsApp and kiosk integrations
- Analytics dashboard for conversion tracking
- User accounts for conversation history persistence

---

*Design validated: 2026-01-16*
*Next step: `/oss:plan` to create TDD implementation plan*
