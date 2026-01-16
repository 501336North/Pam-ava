# ADR-001: Query Parameter Multi-Tenancy

**Date:** 2026-01-16
**Status:** Accepted
**Deciders:** Product Owner, Development Team

## Context

AVA is designed as a multi-tenant platform where each brand/store has isolated products, avatar configurations, and AI settings. We need to determine how to route users to the correct tenant.

**Requirements:**
- MVP needs to validate multi-tenant architecture
- Future vision includes white-label deployment with custom domains
- Must be simple to implement and test
- Should not require DNS configuration for MVP

## Decision

Use query parameter routing (`?store={tenant_slug}`) for the MVP.

**URL Format:** `https://ava.example.com/?store=acme`

The tenant slug in the query parameter will:
1. Resolve the tenant configuration
2. Filter products by tenant
3. Load tenant-specific video clips
4. Apply tenant's AI provider settings

## Consequences

### Positive
- Simple to implement and test
- No DNS/subdomain configuration needed
- Easy to switch tenants for demo purposes
- Works immediately on any hosting platform
- Clear parameter visible in URL for debugging

### Negative
- Less "branded" experience for end users
- URL looks less professional than custom domain
- Query parameters can be lost in some sharing scenarios
- SEO considerations (though not critical for MVP)

### Neutral
- Abstraction layer will support future subdomain/custom domain upgrade
- TenantResolver service designed with provider pattern for easy swap

## Alternatives Considered

### Alternative 1: Subdomain-Based Routing
- Format: `acme.ava.example.com`
- Pros: Cleaner URLs, better branding, standard SaaS pattern
- Cons: Requires wildcard DNS, SSL certificate management, more complex local dev
- **Rejected:** Too much infrastructure complexity for MVP validation

### Alternative 2: Custom Domains
- Format: `shop.acme.com` pointing to AVA
- Pros: Full white-label experience, best branding
- Cons: Requires DNS verification, SSL provisioning, complex routing
- **Rejected:** Enterprise feature, not needed for MVP validation

### Alternative 3: Path-Based Routing
- Format: `ava.example.com/store/acme`
- Pros: Clean URLs, no DNS needed
- Cons: Conflicts with Next.js app routes, harder to configure
- **Rejected:** Technical complexity with Next.js routing

## Migration Path

When upgrading to subdomain or custom domain routing:

1. Create `TenantResolver` interface with multiple implementations
2. Add `SubdomainTenantResolver` that extracts tenant from host header
3. Add `CustomDomainTenantResolver` with domain-to-tenant mapping
4. Configure at runtime based on environment/tenant settings

```typescript
interface TenantResolver {
  resolve(request: Request): Promise<Tenant | null>;
}

// MVP
class QueryParamTenantResolver implements TenantResolver { ... }

// Future
class SubdomainTenantResolver implements TenantResolver { ... }
class CustomDomainTenantResolver implements TenantResolver { ... }
```

## Related Decisions

- ADR-002: Database Separation (tenant data isolation)
