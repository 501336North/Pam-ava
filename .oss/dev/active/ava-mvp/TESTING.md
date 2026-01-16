# Testing Strategy: AVA MVP

## Test Pyramid

```
        /\
       /  \      E2E Tests (Playwright)
      /----\     - Happy path: conversation → recommendation → checkout
     /      \
    /--------\   Integration Tests
   /          \  - API routes with test DB
  /------------\ - Medusa client integration
 /              \
/----------------\ Unit Tests (Vitest)
                   - Services, adapters, resolvers
                   - London TDD with mocks
```

## Test Tools

| Layer | Tool | Purpose |
|-------|------|---------|
| Unit | Vitest | Fast, TypeScript-native |
| Mocking | vitest-mock-extended | Type-safe mocks |
| Integration | Vitest + Prisma test utils | DB testing |
| E2E | Playwright | Browser automation |
| API | Supertest | HTTP testing |

## Test Coverage Goals

| Component | Target |
|-----------|--------|
| Services | 90%+ |
| API Routes | 85%+ |
| UI Components | 70%+ |
| Overall | 80%+ |

## Unit Test Categories

### TenantService
- [ ] `findBySlug()` - returns tenant for valid slug
- [ ] `findBySlug()` - returns null for invalid slug
- [ ] `findById()` - returns tenant for valid ID

### AIProviderAdapter
- [ ] OpenRouter provider - formats request correctly
- [ ] OpenRouter provider - parses response correctly
- [ ] Ollama provider - formats request correctly
- [ ] Ollama provider - parses response correctly
- [ ] Factory - creates correct provider from settings

### ProductContextBuilder
- [ ] Builds context with all tenant products
- [ ] Formats products for AI prompt
- [ ] Handles empty product catalog

### VideoClipResolver
- [ ] Returns explicit clipTrigger from response
- [ ] Maps `show_products` action to `found_products` clip
- [ ] Maps `add_to_cart` action to `added_to_cart` clip
- [ ] Returns fallback for unknown triggers

### ConversationService
- [ ] Sends message to AI provider
- [ ] Includes product context in request
- [ ] Returns structured response with action
- [ ] Handles AI provider errors gracefully

## Integration Test Categories

### API Routes
- [ ] GET `/api/v1/tenants/{slug}` - valid tenant
- [ ] GET `/api/v1/tenants/{slug}` - invalid tenant (404)
- [ ] POST `/api/v1/conversations/messages` - successful response
- [ ] POST `/api/v1/conversations/messages` - AI error handling
- [ ] GET `/api/v1/clips` - list clips for tenant
- [ ] GET `/api/v1/clips/{trigger}` - get specific clip
- [ ] Admin routes with authentication

### Database
- [ ] Tenant CRUD operations
- [ ] VideoClip CRUD with tenant isolation
- [ ] TenantSettings upsert

## E2E Test Scenarios

### Happy Path
1. Navigate to `/?store=demo`
2. See welcome video and greeting message
3. Type "I'm looking for a gift"
4. Receive product recommendations
5. Click "Add to Cart" on a product
6. See cart update and confirmation video
7. Click "Checkout"
8. Complete Stripe test payment

### Edge Cases
- [ ] Invalid store parameter
- [ ] Missing store parameter
- [ ] AI provider timeout
- [ ] Video clip not found

## Test Data

### Demo Tenant
```typescript
{
  slug: 'demo',
  name: 'Demo Store',
  welcomeMessage: 'Welcome to Demo Store!'
}
```

### Test Products
```typescript
[
  { title: 'Silk Scarf', price: 4999, category: 'accessories' },
  { title: 'Leather Wallet', price: 7999, category: 'accessories' },
  { title: 'Cotton T-Shirt', price: 2999, category: 'clothing' }
]
```

## Test Results

| Date | Unit | Integration | E2E | Coverage |
|------|------|-------------|-----|----------|
| - | - | - | - | - |

*Updated after each test run*
