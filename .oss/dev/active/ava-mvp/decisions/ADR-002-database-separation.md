# ADR-002: Separate Databases for AVA and Medusa

**Date:** 2026-01-16
**Status:** Accepted
**Deciders:** Development Team

## Context

AVA needs custom entities (Tenant, VideoClip, TenantSettings) alongside Medusa's e-commerce entities (Product, Cart, Order). We need to decide how to manage these schemas.

**Technical constraints:**
- Medusa uses MikroORM with its own migration system
- AVA frontend is Next.js, commonly paired with Prisma
- Team has more experience with Prisma than MikroORM
- Need to avoid blocking Medusa upgrades

## Decision

Maintain **separate databases** managed by different ORMs:

| Component | Database | ORM | Entities |
|-----------|----------|-----|----------|
| AVA | `ava_db` | Prisma | Tenant, VideoClip, TenantSettings |
| Medusa | `medusa_db` | MikroORM | Product, Cart, Order, Customer |

**Integration point:** Products linked to tenants via Medusa's `metadata.tenant_id` field.

## Consequences

### Positive
- Clean separation of concerns
- AVA can evolve independently of Medusa
- Medusa upgrades don't affect AVA schema
- Team can use familiar Prisma patterns
- Simpler local development (can run AVA without Medusa for UI work)
- Easier testing (mock Medusa client, test AVA DB directly)

### Negative
- Two databases to manage and back up
- No foreign key constraints across databases
- Potential data consistency issues (orphaned products if tenant deleted)
- Need to join data in application layer

### Neutral
- Both databases can be PostgreSQL (same ops knowledge)
- Render supports multiple PostgreSQL instances
- May consolidate later if warranted

## Alternatives Considered

### Alternative 1: Extend Medusa with Custom Entities
- Approach: Add Tenant, VideoClip to Medusa using MikroORM
- Pros: Single database, foreign keys work, atomic transactions
- Cons: Coupled to Medusa internals, MikroORM learning curve, upgrade risk
- **Rejected:** Too tightly coupled, team unfamiliar with MikroORM

### Alternative 2: Single Database, Prisma Only
- Approach: Use Prisma for everything, bypass Medusa ORM
- Pros: Single ORM, single database
- Cons: Can't use Medusa's built-in features, have to rebuild e-commerce
- **Rejected:** Defeats purpose of using Medusa

### Alternative 3: Medusa Modules (v2 Architecture)
- Approach: Build AVA as a Medusa module
- Pros: Official extensibility pattern
- Cons: Medusa v2 is newer, less documentation, more complex
- **Rejected:** Higher complexity for MVP, can migrate later

## Data Consistency Strategy

Since we can't use cross-database foreign keys:

1. **Tenant deletion:** Soft-delete tenants, or cascade-delete products via Medusa API
2. **Product filtering:** Always filter by `metadata.tenant_id` at query time
3. **Orphan cleanup:** Background job to detect orphaned products (future)

```typescript
// Medusa product filtering
const products = await medusaClient.products.list({
  metadata: { tenant_id: tenantId }
});

// When deleting tenant, also clean up Medusa
await tenantService.delete(tenantId);
await medusaClient.admin.products.deleteByMetadata({ tenant_id: tenantId });
```

## Related Decisions

- ADR-001: Query Param Multi-Tenancy (tenant resolution)
