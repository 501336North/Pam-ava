# Implementation Plan: AVA MVP

## Summary

Build a conversational commerce MVP where users interact with a video avatar AI sales agent to discover and purchase products. Multi-tenant architecture supports future white-label deployment.

## Design Reference

- Design: `.oss/dev/active/ava-mvp/DESIGN.md`
- Requirements: `.oss/dev/active/ava-mvp/REQUIREMENTS.md`
- API: `.oss/dev/active/ava-mvp/API.md`
- Data Model: `.oss/dev/active/ava-mvp/DATA-MODEL.md`
- ADRs: `.oss/dev/active/ava-mvp/decisions/`

---

## Implementation Phases

| Phase | Focus | Tasks | Dependencies |
|-------|-------|-------|--------------|
| 1 | Foundation | 4 | None |
| 2 | Backend Services | 5 | Phase 1 |
| 3 | Medusa Integration | 3 | Phase 1 |
| 4 | Frontend Core | 5 | Phase 2, 3 |
| 5 | Admin & Polish | 3 | Phase 4 |

**Total Tasks:** 20

---

## Phase 1: Foundation

### Task 1.1: Project Scaffolding

**Objective:** Set up Next.js project with TypeScript, testing, and linting

**Tests to Write (RED step):**
- [ ] Test: `should have TypeScript configured with strict mode`
  - File: `test/setup.test.ts`
  - Assertion: `tsconfig.json` has `strict: true`
- [ ] Test: `should have Vitest configured`
  - File: `test/setup.test.ts`
  - Assertion: Vitest runs successfully
- [ ] Test: `should have ESLint configured`
  - File: `test/setup.test.ts`
  - Assertion: ESLint runs without configuration errors

**Implementation (GREEN step):**
- Create Next.js app with App Router
- Configure TypeScript strict mode
- Set up Vitest with `vitest.config.ts`
- Configure ESLint and Prettier
- Create `src/` directory structure

**Refactor (REFACTOR step):**
- [ ] Organize scripts in package.json
- [ ] Add husky + lint-staged for pre-commit hooks

**Acceptance Criteria:**
- [ ] `npm run dev` starts the app
- [ ] `npm run test` runs Vitest
- [ ] `npm run lint` passes
- [ ] `npm run typecheck` passes

---

### Task 1.2: Prisma Setup and Schema

**Objective:** Configure Prisma with AVA database schema

**Tests to Write (RED step):**
- [ ] Test: `Tenant model exists with required fields`
  - File: `test/db/schema.test.ts`
  - Assertion: Can create and query Tenant
- [ ] Test: `VideoClip model exists with tenant relation`
  - File: `test/db/schema.test.ts`
  - Assertion: Can create VideoClip linked to Tenant
- [ ] Test: `TenantSettings model exists with tenant relation`
  - File: `test/db/schema.test.ts`
  - Assertion: Can create TenantSettings linked to Tenant
- [ ] Test: `Cascade delete works for tenant`
  - File: `test/db/schema.test.ts`
  - Assertion: Deleting Tenant removes related records

**Implementation (GREEN step):**
- File: `prisma/schema.prisma`
- Create Tenant, VideoClip, TenantSettings models
- Configure PostgreSQL datasource
- Generate Prisma client

**Refactor (REFACTOR step):**
- [ ] Add seed script for demo tenant
- [ ] Configure test database URL

**Acceptance Criteria:**
- [ ] `npx prisma migrate dev` succeeds
- [ ] `npx prisma generate` creates client
- [ ] Schema tests pass

---

### Task 1.3: Core TypeScript Types

**Objective:** Define shared types matching API contracts

**Tests to Write (RED step):**
- [ ] Test: `ChatMessage type has role and content`
  - File: `test/types/api.test.ts`
  - Assertion: Type compiles with valid data
- [ ] Test: `ConversationResponse type matches API spec`
  - File: `test/types/api.test.ts`
  - Assertion: Type includes message, action, clipTrigger, products
- [ ] Test: `AIProvider enum has OPENROUTER and OLLAMA`
  - File: `test/types/api.test.ts`
  - Assertion: Enum values match spec

**Implementation (GREEN step):**
- File: `src/types/api.ts` - API request/response types
- File: `src/types/domain.ts` - Domain entities
- File: `src/types/index.ts` - Re-exports

**Refactor (REFACTOR step):**
- [ ] Add JSDoc comments for complex types
- [ ] Use branded types for IDs if needed

**Acceptance Criteria:**
- [ ] All types compile
- [ ] Types match API.md specification
- [ ] No `any` types

---

### Task 1.4: Repository Interfaces and Implementations

**Objective:** Create data access layer with Prisma implementations

**Tests to Write (RED step):**
- [ ] Test: `TenantRepository.findBySlug returns tenant`
  - File: `test/repositories/tenant.test.ts`
  - Assertion: Returns tenant for existing slug
- [ ] Test: `TenantRepository.findBySlug returns null for invalid`
  - File: `test/repositories/tenant.test.ts`
  - Assertion: Returns null for non-existent slug
- [ ] Test: `VideoClipRepository.findByTenantId returns clips`
  - File: `test/repositories/video-clip.test.ts`
  - Assertion: Returns all clips for tenant
- [ ] Test: `VideoClipRepository.findByTriggerKey returns clip`
  - File: `test/repositories/video-clip.test.ts`
  - Assertion: Returns clip for valid trigger key
- [ ] Test: `TenantSettingsRepository.findByTenantId returns settings`
  - File: `test/repositories/tenant-settings.test.ts`
  - Assertion: Returns settings for tenant

**Implementation (GREEN step):**
- File: `src/repositories/interfaces.ts` - Repository interfaces
- File: `src/repositories/tenant.ts` - TenantRepository
- File: `src/repositories/video-clip.ts` - VideoClipRepository
- File: `src/repositories/tenant-settings.ts` - TenantSettingsRepository
- File: `src/lib/prisma.ts` - Prisma client singleton

**Refactor (REFACTOR step):**
- [ ] Extract common error handling
- [ ] Add repository factory for DI

**Acceptance Criteria:**
- [ ] All repository tests pass
- [ ] Integration tests with test database pass
- [ ] Repositories use Prisma correctly

---

## Phase 2: Backend Services

### Task 2.1: TenantService

**Objective:** Business logic for tenant resolution

**Tests to Write (RED step):**
- [ ] Test: `should return tenant for valid slug`
  - File: `test/services/tenant.test.ts`
  - Assertion: Returns full tenant config
- [ ] Test: `should throw TenantNotFoundError for invalid slug`
  - File: `test/services/tenant.test.ts`
  - Assertion: Throws specific error type
- [ ] Test: `should include welcome message in response`
  - File: `test/services/tenant.test.ts`
  - Assertion: Response includes welcomeMessage

**Implementation (GREEN step):**
- File: `src/services/tenant.ts`
- Functions:
  - `getTenantBySlug(slug: string): Promise<Tenant>`
- Use mocked TenantRepository in tests

**Refactor (REFACTOR step):**
- [ ] Add caching for tenant lookups
- [ ] Create custom error classes

**Acceptance Criteria:**
- [ ] All tests pass with mocked repository
- [ ] Error handling is explicit
- [ ] Maps to US-010

---

### Task 2.2: AIProviderAdapter

**Objective:** Abstract AI providers behind common interface

**Tests to Write (RED step):**
- [ ] Test: `OpenRouterProvider formats request correctly`
  - File: `test/services/ai/openrouter.test.ts`
  - Assertion: Request matches OpenRouter API spec
- [ ] Test: `OpenRouterProvider parses response correctly`
  - File: `test/services/ai/openrouter.test.ts`
  - Assertion: Returns ConversationResponse
- [ ] Test: `OllamaProvider formats request correctly`
  - File: `test/services/ai/ollama.test.ts`
  - Assertion: Request matches Ollama API spec
- [ ] Test: `OllamaProvider parses response correctly`
  - File: `test/services/ai/ollama.test.ts`
  - Assertion: Returns ConversationResponse
- [ ] Test: `createAIProvider returns correct provider type`
  - File: `test/services/ai/factory.test.ts`
  - Assertion: Factory creates right provider based on settings
- [ ] Test: `should handle API timeout gracefully`
  - File: `test/services/ai/error-handling.test.ts`
  - Assertion: Returns fallback response after timeout

**Implementation (GREEN step):**
- File: `src/services/ai/types.ts` - AIProvider interface
- File: `src/services/ai/openrouter.ts` - OpenRouterProvider
- File: `src/services/ai/ollama.ts` - OllamaProvider
- File: `src/services/ai/factory.ts` - createAIProvider factory
- File: `src/services/ai/prompts.ts` - System prompts

**Refactor (REFACTOR step):**
- [ ] Extract common HTTP handling
- [ ] Add response parsing utilities

**Acceptance Criteria:**
- [ ] Both providers work with mocked HTTP
- [ ] Factory creates correct provider
- [ ] Error handling for timeouts/failures
- [ ] Maps to US-009, ADR-003

---

### Task 2.3: ProductContextBuilder

**Objective:** Build AI context from tenant products

**Tests to Write (RED step):**
- [ ] Test: `should include all tenant products in context`
  - File: `test/services/product-context.test.ts`
  - Assertion: All products appear in formatted context
- [ ] Test: `should format products for AI consumption`
  - File: `test/services/product-context.test.ts`
  - Assertion: Format includes title, price, description
- [ ] Test: `should handle empty product catalog`
  - File: `test/services/product-context.test.ts`
  - Assertion: Returns valid context with empty message
- [ ] Test: `should only include products for specified tenant`
  - File: `test/services/product-context.test.ts`
  - Assertion: No cross-tenant product leakage

**Implementation (GREEN step):**
- File: `src/services/product-context.ts`
- Functions:
  - `buildProductContext(tenantId: string): Promise<ProductContext>`
  - `formatProductsForPrompt(products: Product[]): string`
- Use Medusa client (mocked in tests)

**Refactor (REFACTOR step):**
- [ ] Add product context caching
- [ ] Prepare abstraction for RAG upgrade

**Acceptance Criteria:**
- [ ] Context builds correctly for tenant
- [ ] Format is AI-friendly
- [ ] Maps to US-011

---

### Task 2.4: VideoClipResolver

**Objective:** Map AI responses to video clips

**Tests to Write (RED step):**
- [ ] Test: `should return explicit clipTrigger from response`
  - File: `test/services/video-clip-resolver.test.ts`
  - Assertion: Returns clip matching response.clipTrigger
- [ ] Test: `should map show_products action to found_products`
  - File: `test/services/video-clip-resolver.test.ts`
  - Assertion: Returns found_products clip
- [ ] Test: `should map add_to_cart action to added_to_cart`
  - File: `test/services/video-clip-resolver.test.ts`
  - Assertion: Returns added_to_cart clip
- [ ] Test: `should return fallback for unknown triggers`
  - File: `test/services/video-clip-resolver.test.ts`
  - Assertion: Returns fallback clip
- [ ] Test: `should handle missing clips gracefully`
  - File: `test/services/video-clip-resolver.test.ts`
  - Assertion: Returns null or fallback when clip not found

**Implementation (GREEN step):**
- File: `src/services/video-clip-resolver.ts`
- Functions:
  - `resolveClip(response: AIResponse, tenantId: string): Promise<VideoClip | null>`
- Use VideoClipRepository (mocked in tests)

**Refactor (REFACTOR step):**
- [ ] Add clip preloading for performance
- [ ] Cache clip mappings per tenant

**Acceptance Criteria:**
- [ ] All mapping scenarios covered
- [ ] Graceful handling of missing clips
- [ ] Maps to US-005, US-012

---

### Task 2.5: ConversationService

**Objective:** Orchestrate conversation flow

**Tests to Write (RED step):**
- [ ] Test: `should send message to AI provider`
  - File: `test/services/conversation.test.ts`
  - Assertion: AIProvider.chat called with message
- [ ] Test: `should include product context in AI request`
  - File: `test/services/conversation.test.ts`
  - Assertion: Context includes products
- [ ] Test: `should resolve video clip for response`
  - File: `test/services/conversation.test.ts`
  - Assertion: Response includes clipTrigger
- [ ] Test: `should include products when action is show_products`
  - File: `test/services/conversation.test.ts`
  - Assertion: Response includes product details
- [ ] Test: `should handle AI errors gracefully`
  - File: `test/services/conversation.test.ts`
  - Assertion: Returns fallback response on error

**Implementation (GREEN step):**
- File: `src/services/conversation.ts`
- Functions:
  - `processMessage(request: SendMessageRequest): Promise<ConversationResponse>`
- Orchestrates: AIProvider, ProductContextBuilder, VideoClipResolver

**Refactor (REFACTOR step):**
- [ ] Extract response enrichment logic
- [ ] Add conversation state tracking (future)

**Acceptance Criteria:**
- [ ] Full conversation flow works
- [ ] All collaborators properly mocked
- [ ] Maps to US-001, US-002

---

## Phase 3: Medusa Integration

### Task 3.1: Medusa Backend Setup

**Objective:** Set up and configure Medusa backend

**Tests to Write (RED step):**
- [ ] Test: `Medusa server starts successfully`
  - File: `test/medusa/setup.test.ts`
  - Assertion: Health endpoint returns 200
- [ ] Test: `Medusa store API is accessible`
  - File: `test/medusa/setup.test.ts`
  - Assertion: Can list products
- [ ] Test: `Stripe plugin is configured`
  - File: `test/medusa/setup.test.ts`
  - Assertion: Stripe payment provider available

**Implementation (GREEN step):**
- Create `medusa-backend/` directory
- Initialize Medusa project
- Configure PostgreSQL and Redis
- Add Stripe plugin (test mode)
- Configure CORS for frontend

**Refactor (REFACTOR step):**
- [ ] Add Docker Compose for local dev
- [ ] Document environment variables

**Acceptance Criteria:**
- [ ] Medusa starts and responds
- [ ] Admin panel accessible
- [ ] Stripe test mode configured

---

### Task 3.2: Product Seeding with Tenant Metadata

**Objective:** Seed demo products with tenant association

**Tests to Write (RED step):**
- [ ] Test: `Products have tenant_id in metadata`
  - File: `test/medusa/products.test.ts`
  - Assertion: Product metadata includes tenant_id
- [ ] Test: `Can filter products by tenant metadata`
  - File: `test/medusa/products.test.ts`
  - Assertion: Query returns only tenant's products
- [ ] Test: `Demo tenant has sample products`
  - File: `test/medusa/products.test.ts`
  - Assertion: Demo tenant has 5+ products

**Implementation (GREEN step):**
- File: `medusa-backend/src/scripts/seed-products.ts`
- Create 5-10 sample products for demo tenant
- Categories: accessories, clothing, gifts
- Include images, descriptions, prices

**Refactor (REFACTOR step):**
- [ ] Create seed script for multiple tenants
- [ ] Add product images to public folder

**Acceptance Criteria:**
- [ ] Demo tenant has products
- [ ] Products filterable by tenant
- [ ] Maps to US-007

---

### Task 3.3: Cart and Checkout Integration

**Objective:** Wire up Medusa cart/checkout to frontend

**Tests to Write (RED step):**
- [ ] Test: `Can create cart`
  - File: `test/medusa/cart.test.ts`
  - Assertion: Cart creation returns cart ID
- [ ] Test: `Can add item to cart`
  - File: `test/medusa/cart.test.ts`
  - Assertion: Line item appears in cart
- [ ] Test: `Can complete checkout with test card`
  - File: `test/medusa/checkout.test.ts`
  - Assertion: Order created successfully

**Implementation (GREEN step):**
- File: `src/lib/medusa-client.ts` - Medusa client setup
- File: `src/services/cart.ts` - Cart service wrapper
- Configure Stripe test keys

**Refactor (REFACTOR step):**
- [ ] Add cart persistence to session
- [ ] Handle checkout errors

**Acceptance Criteria:**
- [ ] Full checkout flow works
- [ ] Stripe test payments succeed
- [ ] Maps to US-003, US-004

---

## Phase 4: Frontend Core

### Task 4.1: TenantProvider and Routing

**Objective:** React context for tenant and URL routing

**Tests to Write (RED step):**
- [ ] Test: `TenantProvider extracts store from URL`
  - File: `test/components/TenantProvider.test.tsx`
  - Assertion: Context has tenant from `?store=` param
- [ ] Test: `Shows error for invalid store`
  - File: `test/components/TenantProvider.test.tsx`
  - Assertion: Renders error state
- [ ] Test: `Shows prompt when no store param`
  - File: `test/components/TenantProvider.test.tsx`
  - Assertion: Renders store selection prompt
- [ ] Test: `Loads tenant configuration on mount`
  - File: `test/components/TenantProvider.test.tsx`
  - Assertion: Fetches from API and sets context

**Implementation (GREEN step):**
- File: `src/components/TenantProvider.tsx`
- File: `src/hooks/useTenant.ts`
- Handle loading, error, success states

**Refactor (REFACTOR step):**
- [ ] Add session storage for cart ID
- [ ] Persist conversation to localStorage

**Acceptance Criteria:**
- [ ] Tenant resolves from URL
- [ ] Context available to children
- [ ] Maps to US-001, US-010

---

### Task 4.2: ChatInterface Component

**Objective:** Chat UI with message list and input

**Tests to Write (RED step):**
- [ ] Test: `Renders message list`
  - File: `test/components/ChatInterface.test.tsx`
  - Assertion: Messages appear in order
- [ ] Test: `Handles user input`
  - File: `test/components/ChatInterface.test.tsx`
  - Assertion: Input value updates on change
- [ ] Test: `Calls onSend when form submitted`
  - File: `test/components/ChatInterface.test.tsx`
  - Assertion: Callback invoked with message
- [ ] Test: `Shows typing indicator when loading`
  - File: `test/components/ChatInterface.test.tsx`
  - Assertion: Indicator visible during API call
- [ ] Test: `Renders product cards inline`
  - File: `test/components/ChatInterface.test.tsx`
  - Assertion: ProductCard components appear in message

**Implementation (GREEN step):**
- File: `src/components/ChatInterface.tsx`
- File: `src/components/MessageList.tsx`
- File: `src/components/ChatInput.tsx`
- File: `src/components/TypingIndicator.tsx`

**Refactor (REFACTOR step):**
- [ ] Add scroll-to-bottom behavior
- [ ] Optimize re-renders with memo

**Acceptance Criteria:**
- [ ] Chat UI renders correctly
- [ ] Messages display properly
- [ ] Input works as expected
- [ ] Maps to US-001, US-002

---

### Task 4.3: VideoAvatar Component

**Objective:** Video player that responds to triggers

**Tests to Write (RED step):**
- [ ] Test: `Plays video when clipUrl changes`
  - File: `test/components/VideoAvatar.test.tsx`
  - Assertion: Video src updates and plays
- [ ] Test: `Shows loading state before video ready`
  - File: `test/components/VideoAvatar.test.tsx`
  - Assertion: Loading placeholder visible
- [ ] Test: `Handles missing clip gracefully`
  - File: `test/components/VideoAvatar.test.tsx`
  - Assertion: Shows fallback or placeholder
- [ ] Test: `Loops thinking clip until stopped`
  - File: `test/components/VideoAvatar.test.tsx`
  - Assertion: Video loops when trigger is "thinking"

**Implementation (GREEN step):**
- File: `src/components/VideoAvatar.tsx`
- Use HTML5 video element
- Handle autoplay restrictions (muted initially)

**Refactor (REFACTOR step):**
- [ ] Add video preloading
- [ ] Smooth transitions between clips

**Acceptance Criteria:**
- [ ] Video plays on trigger
- [ ] Proper loading/error states
- [ ] Maps to US-005

---

### Task 4.4: ProductCard and CartDrawer

**Objective:** Product display and cart management UI

**Tests to Write (RED step):**
- [ ] Test: `ProductCard renders product details`
  - File: `test/components/ProductCard.test.tsx`
  - Assertion: Shows title, price, image
- [ ] Test: `Add to Cart button calls handler`
  - File: `test/components/ProductCard.test.tsx`
  - Assertion: onClick invoked with product
- [ ] Test: `CartDrawer shows cart items`
  - File: `test/components/CartDrawer.test.tsx`
  - Assertion: Line items rendered
- [ ] Test: `CartDrawer shows item count in header`
  - File: `test/components/CartDrawer.test.tsx`
  - Assertion: Count badge visible
- [ ] Test: `Checkout button navigates to checkout`
  - File: `test/components/CartDrawer.test.tsx`
  - Assertion: Links to Medusa checkout

**Implementation (GREEN step):**
- File: `src/components/ProductCard.tsx`
- File: `src/components/CartDrawer.tsx`
- File: `src/hooks/useCart.ts`

**Refactor (REFACTOR step):**
- [ ] Add cart animation on add
- [ ] Format prices properly

**Acceptance Criteria:**
- [ ] Products display correctly
- [ ] Cart updates on add
- [ ] Maps to US-003, US-004

---

### Task 4.5: ConversationPage Assembly

**Objective:** Main page bringing all components together

**Tests to Write (RED step):**
- [ ] Test: `Page renders video avatar and chat`
  - File: `test/app/page.test.tsx`
  - Assertion: Both components visible
- [ ] Test: `Sends message on chat submit`
  - File: `test/app/page.test.tsx`
  - Assertion: API called, response displayed
- [ ] Test: `Updates video on AI response`
  - File: `test/app/page.test.tsx`
  - Assertion: Video clip changes with response
- [ ] Test: `Shows cart icon with count`
  - File: `test/app/page.test.tsx`
  - Assertion: Header shows cart status

**Implementation (GREEN step):**
- File: `src/app/page.tsx`
- File: `src/app/layout.tsx`
- Wire up: TenantProvider, VideoAvatar, ChatInterface, CartDrawer

**Refactor (REFACTOR step):**
- [ ] Add responsive layout
- [ ] Improve mobile experience

**Acceptance Criteria:**
- [ ] Full conversation flow works
- [ ] All components integrated
- [ ] Maps to all shopper stories

---

## Phase 5: Admin & Polish

### Task 5.1: Video Clips Admin Page

**Objective:** Admin UI to upload and manage video clips

**Tests to Write (RED step):**
- [ ] Test: `Lists existing clips for tenant`
  - File: `test/app/admin/clips.test.tsx`
  - Assertion: Table shows clips
- [ ] Test: `Upload form accepts video file`
  - File: `test/app/admin/clips.test.tsx`
  - Assertion: File input works
- [ ] Test: `Delete button removes clip`
  - File: `test/app/admin/clips.test.tsx`
  - Assertion: Clip removed from list

**Implementation (GREEN step):**
- File: `src/app/admin/clips/page.tsx`
- File: `src/app/api/v1/admin/clips/route.ts`
- Handle file upload to local storage

**Refactor (REFACTOR step):**
- [ ] Add drag-and-drop upload
- [ ] Show upload progress

**Acceptance Criteria:**
- [ ] Can list, add, update, delete clips
- [ ] Maps to US-008

---

### Task 5.2: AI Settings Admin Page

**Objective:** Admin UI to configure AI provider

**Tests to Write (RED step):**
- [ ] Test: `Shows current AI settings`
  - File: `test/app/admin/settings.test.tsx`
  - Assertion: Form populated with settings
- [ ] Test: `OpenRouter form shows API key field`
  - File: `test/app/admin/settings.test.tsx`
  - Assertion: API key input visible when OpenRouter selected
- [ ] Test: `Ollama form shows base URL field`
  - File: `test/app/admin/settings.test.tsx`
  - Assertion: URL input visible when Ollama selected
- [ ] Test: `Save updates settings`
  - File: `test/app/admin/settings.test.tsx`
  - Assertion: API called with form data

**Implementation (GREEN step):**
- File: `src/app/admin/settings/page.tsx`
- File: `src/app/api/v1/admin/settings/route.ts`

**Refactor (REFACTOR step):**
- [ ] Add connection test button
- [ ] Mask API key display

**Acceptance Criteria:**
- [ ] Can view and update AI settings
- [ ] Maps to US-009

---

### Task 5.3: E2E Tests (Playwright)

**Objective:** End-to-end tests for critical flows

**Tests to Write (RED step):**
- [ ] Test: `Happy path: conversation to checkout`
  - File: `e2e/happy-path.spec.ts`
  - Steps: Navigate → Chat → See products → Add to cart → Checkout
- [ ] Test: `Invalid store shows error`
  - File: `e2e/error-handling.spec.ts`
  - Assertion: Error message displayed
- [ ] Test: `Video plays on conversation events`
  - File: `e2e/video-avatar.spec.ts`
  - Assertion: Video element plays

**Implementation (GREEN step):**
- Configure Playwright
- Set up test fixtures (demo tenant, products)
- Write E2E test specs

**Refactor (REFACTOR step):**
- [ ] Add visual regression tests
- [ ] Parallelize test runs

**Acceptance Criteria:**
- [ ] All E2E tests pass
- [ ] CI runs E2E tests
- [ ] Maps to all success criteria

---

## Testing Strategy

### Unit Tests
- [ ] Services: TenantService, ConversationService, AIProviderAdapter
- [ ] Repositories: All CRUD operations
- [ ] VideoClipResolver: All mapping scenarios

### Integration Tests
- [ ] API routes with test database
- [ ] Medusa client operations
- [ ] Full conversation flow with mocked AI

### E2E Tests
- [ ] Happy path: conversation → recommendation → checkout
- [ ] Error handling: invalid tenant, AI failures
- [ ] Video avatar playback

### Edge Cases
- [ ] Empty product catalog
- [ ] AI provider timeout
- [ ] Missing video clips
- [ ] Browser localStorage disabled

---

## Security Checklist

- [ ] AI API keys encrypted in database
- [ ] Admin routes require authentication
- [ ] Tenant isolation enforced in all queries
- [ ] Input validation on all API endpoints
- [ ] No SQL injection (using Prisma)
- [ ] XSS prevention in React (default)
- [ ] CORS configured correctly
- [ ] Stripe handles PCI compliance

---

## Performance Considerations

- [ ] Tenant configuration caching
- [ ] Video clip preloading
- [ ] Product context caching
- [ ] Lazy loading for chat history
- [ ] Image optimization for products

---

## Rollout Strategy

1. **Local Development**
   - All services running locally
   - Test with demo tenant

2. **Staging (Render)**
   - Deploy all services
   - Stripe test mode
   - Manual testing

3. **Production**
   - Switch Stripe to live mode
   - Monitor error rates
   - Gradual tenant onboarding

---

## Summary

| Metric | Count |
|--------|-------|
| Total Phases | 5 |
| Total Tasks | 20 |
| Unit Test Categories | ~30 |
| Integration Test Categories | ~10 |
| E2E Test Scenarios | 3 |

---

*Plan created: 2026-01-16*
*Ready for: `/oss:build`*
