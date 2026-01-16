# Feature: AVA (AI Virtual Sales Agent) - MVP Requirements

## Overview

This document defines the user stories, acceptance criteria, and edge cases for the AVA MVP. Extracted from the validated design in DESIGN.md.

## Actors

| Actor | Description |
|-------|-------------|
| Shopper | End user visiting the storefront to browse/buy products via conversation |
| Store Admin | Tenant administrator who manages products and configures the avatar |
| System | Automated processes (AI, video playback, cart management) |

---

## User Stories

### Shopper Stories

#### US-001: Start Conversation
**As a** shopper
**I want to** land on a store page and start a conversation with an AI avatar
**So that** I can get personalized help finding products

**Priority:** Must
**Estimate:** Medium

##### Acceptance Criteria

**AC-001.1: Landing with valid store**
- Given I navigate to `/?store=demo`
- When the page loads
- Then I see the video avatar playing the `welcome` clip
- And I see a greeting message in the chat

**AC-001.2: Landing with invalid store**
- Given I navigate to `/?store=nonexistent`
- When the page loads
- Then I see a "Store not found" error message

**AC-001.3: Landing without store param**
- Given I navigate to `/` without a store param
- When the page loads
- Then I see a prompt to select or specify a store

---

#### US-002: Receive Product Recommendations
**As a** shopper
**I want to** describe what I'm looking for and receive relevant product suggestions
**So that** I can find products that match my needs without browsing

**Priority:** Must
**Estimate:** Large

##### Acceptance Criteria

**AC-002.1: Request triggers recommendations**
- Given I am in an active conversation
- When I type "I'm looking for a gift"
- Then the AI responds with 1-3 relevant product suggestions
- And product cards appear inline in the chat

**AC-002.2: Products match tenant**
- Given I am on store `?store=acme`
- When I receive product recommendations
- Then all products belong to the `acme` tenant

**AC-002.3: No matching products**
- Given I ask for something not in the catalog
- When the AI processes my request
- Then the AI explains no exact matches and suggests alternatives or asks clarifying questions

---

#### US-003: Add Product to Cart
**As a** shopper
**I want to** add recommended products to my cart directly from the chat
**So that** I can purchase items the avatar suggests

**Priority:** Must
**Estimate:** Medium

##### Acceptance Criteria

**AC-003.1: Add to cart success**
- Given I see a product card with "Add to Cart" button
- When I click "Add to Cart"
- Then the product is added to my cart
- And the cart icon updates with the new count
- And the avatar plays the `added_to_cart` clip

**AC-003.2: Cart persists in session**
- Given I have items in my cart
- When I refresh the page
- Then my cart items are still present

---

#### US-004: Complete Checkout
**As a** shopper
**I want to** proceed to checkout and complete my purchase
**So that** I can buy the products I selected

**Priority:** Must
**Estimate:** Small

##### Acceptance Criteria

**AC-004.1: Navigate to checkout**
- Given I have items in my cart
- When I click "Checkout" or the avatar prompts checkout
- Then I am taken to the Medusa checkout flow

**AC-004.2: Complete test purchase**
- Given I am on the checkout page
- When I complete the Stripe test payment
- Then my order is created in Medusa

---

#### US-005: View Video Avatar
**As a** shopper
**I want to** see a video avatar that reacts to the conversation
**So that** I feel like I'm interacting with a real sales representative

**Priority:** Must
**Estimate:** Medium

##### Acceptance Criteria

**AC-005.1: Avatar plays on triggers**
- Given a conversation event occurs (greeting, thinking, recommendation)
- When the appropriate trigger fires
- Then the matching video clip plays

**AC-005.2: Fallback clip for unknown triggers**
- Given an unrecognized trigger occurs
- When no specific clip is mapped
- Then the `fallback` clip plays

---

#### US-006: Persist Conversation in Session
**As a** shopper
**I want to** continue my conversation if I refresh the page
**So that** I don't lose my conversation progress during the session

**Priority:** Should
**Estimate:** Small

##### Acceptance Criteria

**AC-006.1: Session persistence**
- Given I have an ongoing conversation
- When I refresh the browser
- Then my conversation history is restored

**AC-006.2: Session cleared on browser close**
- Given I close and reopen the browser
- When I return to the store
- Then I start a fresh conversation

---

### Admin Stories

#### US-007: Manage Products
**As a** store admin
**I want to** add, edit, and remove products from my catalog
**So that** shoppers see accurate product information

**Priority:** Must
**Estimate:** Small (leverages Medusa Admin)

##### Acceptance Criteria

**AC-007.1: Access Medusa Admin**
- Given I am a store admin
- When I navigate to the Medusa Admin panel
- Then I can log in and see my tenant's products

**AC-007.2: CRUD products**
- Given I am logged into Medusa Admin
- When I create, edit, or delete a product
- Then the changes reflect in the storefront conversation

---

#### US-008: Configure Video Clips
**As a** store admin
**I want to** upload and map video clips to conversation triggers
**So that** my avatar plays appropriate videos during interactions

**Priority:** Must
**Estimate:** Medium

##### Acceptance Criteria

**AC-008.1: Upload video clip**
- Given I am on the avatar admin page
- When I upload a video and assign a trigger key
- Then the clip is saved and available for playback

**AC-008.2: Update clip mapping**
- Given an existing clip is mapped to a trigger
- When I change the mapping or upload a new clip
- Then the new clip plays for that trigger

---

#### US-009: Configure AI Provider
**As a** store admin
**I want to** choose between OpenRouter and Ollama for AI
**So that** I can use my preferred AI service

**Priority:** Should
**Estimate:** Small

##### Acceptance Criteria

**AC-009.1: Select OpenRouter**
- Given I am on the settings admin page
- When I select OpenRouter and provide an API key
- Then conversations use OpenRouter for AI responses

**AC-009.2: Select Ollama**
- Given I am on the settings admin page
- When I select Ollama and provide a base URL
- Then conversations use Ollama for AI responses

---

### System Stories

#### US-010: Resolve Tenant
**As the** system
**I want to** resolve the tenant from the `?store=` query parameter
**So that** each store has isolated products, settings, and avatar

**Priority:** Must
**Estimate:** Small

##### Acceptance Criteria

**AC-010.1: Valid tenant resolution**
- Given a request with `?store=acme`
- When the tenant service processes the request
- Then it returns the `acme` tenant configuration

**AC-010.2: Invalid tenant returns error**
- Given a request with `?store=invalid`
- When the tenant service processes the request
- Then it returns a "not found" error

---

#### US-011: Build Product Context
**As the** system
**I want to** load tenant products into the AI context
**So that** the AI can make informed recommendations

**Priority:** Must
**Estimate:** Medium

##### Acceptance Criteria

**AC-011.1: Products loaded into context**
- Given a tenant with 10 products
- When the product context builder runs
- Then all 10 products are formatted and included in the AI prompt

**AC-011.2: Context is tenant-scoped**
- Given multiple tenants exist
- When building context for tenant `acme`
- Then only `acme` products are included

---

#### US-012: Resolve Video Clips
**As the** system
**I want to** select the appropriate video clip based on AI response
**So that** the avatar plays contextually relevant videos

**Priority:** Must
**Estimate:** Small

##### Acceptance Criteria

**AC-012.1: Action maps to clip**
- Given an AI response with action `show_products`
- When the clip resolver runs
- Then it returns `found_products` clip ID

**AC-012.2: Explicit clip trigger**
- Given an AI response with `clipTrigger: "goodbye"`
- When the clip resolver runs
- Then it returns the `goodbye` clip ID

---

## Edge Cases

| Scenario | Expected Behavior |
|----------|-------------------|
| Empty product catalog | AI explains no products available, prompts admin to add products |
| AI provider timeout | Show "thinking" indicator, retry once, then show friendly error |
| AI provider error | Display fallback message: "I'm having trouble right now, please try again" |
| Video clip not found | Skip video playback, continue with text response |
| Invalid video file | Log error, use fallback clip |
| Cart API failure | Show error toast, keep conversation going |
| Stripe checkout failure | Medusa handles error display on checkout page |
| Very long user message | Truncate to reasonable limit (e.g., 2000 chars) with notice |
| Rapid repeated messages | Debounce/throttle to prevent API spam |
| Browser localStorage disabled | Warn user, operate without session persistence |
| Multiple browser tabs | Each tab maintains separate session (no sync) |
| Tenant with no AI config | Use default/demo AI settings or show config required message |
| Concurrent cart modifications | Last write wins (acceptable for MVP) |

---

## Non-Functional Requirements

### Performance
- Page load (Time to First Byte): < 1 second
- AI response latency: < 5 seconds (including video clip selection)
- Video clip starts playing: < 500ms after trigger
- Product search/filter: < 200ms

### Security
- AI API keys encrypted at rest
- Tenant data isolation enforced at query level
- No PII stored in conversation logs (session only)
- Stripe handles all payment data (PCI compliance)

### Reliability
- Graceful degradation if AI provider fails
- Video playback failures don't block conversation
- Session recovery on page refresh

### Scalability (design for, not implement)
- Multi-tenant data model supports 100+ tenants
- Product context builder abstraction supports RAG upgrade
- Video storage abstraction supports cloud migration

### Compatibility
- Modern browsers: Chrome, Firefox, Safari, Edge (latest 2 versions)
- Mobile responsive: iOS Safari, Android Chrome
- JavaScript required (no SSR-only mode)

---

## MoSCoW Prioritization

| Priority | Stories |
|----------|---------|
| **Must** | US-001, US-002, US-003, US-004, US-005, US-007, US-008, US-010, US-011, US-012 |
| **Should** | US-006, US-009 |
| **Could** | - |
| **Won't** | User accounts, custom domains, analytics dashboard (see Out of Scope in DESIGN.md) |

---

## Traceability Matrix

| Requirement | User Story | Acceptance Criteria | Component |
|-------------|-----------|---------------------|-----------|
| Tenant resolution | US-010 | AC-010.1, AC-010.2 | TenantService |
| Product recommendations | US-002 | AC-002.1, AC-002.2, AC-002.3 | ConversationService, ProductContextBuilder |
| Add to cart | US-003 | AC-003.1, AC-003.2 | CartDrawer, MedusaClient |
| Video avatar | US-005 | AC-005.1, AC-005.2 | VideoAvatar, VideoClipResolver |
| Checkout flow | US-004 | AC-004.1, AC-004.2 | Medusa Checkout |
| Session persistence | US-006 | AC-006.1, AC-006.2 | TenantProvider (localStorage) |
| Product management | US-007 | AC-007.1, AC-007.2 | Medusa Admin |
| Clip configuration | US-008 | AC-008.1, AC-008.2 | Custom Admin Page |
| AI provider config | US-009 | AC-009.1, AC-009.2 | TenantSettings, AIProviderAdapter |

---

## Open Questions

- [x] Video avatar approach? → Pre-recorded clips for MVP
- [x] AI provider? → OpenRouter + Ollama (abstracted)
- [x] Multi-tenant routing? → Query param for MVP
- [x] Admin UI? → Medusa Admin + custom avatar settings

---

*Requirements extracted: 2026-01-16*
*Source: .oss/dev/active/ava-mvp/DESIGN.md*
*Next step: `/oss:api-design` for API contracts*
