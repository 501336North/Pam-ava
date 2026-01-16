# Architecture Decision Records - AVA MVP

This directory contains Architecture Decision Records (ADRs) documenting significant technical decisions made during the design and development of AVA.

## Index

| ADR | Title | Status | Date |
|-----|-------|--------|------|
| [ADR-001](ADR-001-query-param-multitenancy.md) | Query Parameter Multi-Tenancy | Accepted | 2026-01-16 |
| [ADR-002](ADR-002-database-separation.md) | Separate Databases for AVA and Medusa | Accepted | 2026-01-16 |
| [ADR-003](ADR-003-ai-provider-abstraction.md) | AI Provider Abstraction (OpenRouter + Ollama) | Accepted | 2026-01-16 |
| [ADR-004](ADR-004-prerecorded-video-clips.md) | Pre-Recorded Video Clips for Avatar | Accepted | 2026-01-16 |

## Decision Summary

### Multi-Tenancy (ADR-001)
- **Decision:** Query parameter routing (`?store=slug`)
- **Rationale:** Simplest approach for MVP, no DNS configuration needed
- **Future:** Upgrade to subdomain or custom domain routing

### Database Architecture (ADR-002)
- **Decision:** Separate Prisma database for AVA entities
- **Rationale:** Clean separation from Medusa, team familiarity with Prisma
- **Integration:** Products linked via Medusa metadata field

### AI Integration (ADR-003)
- **Decision:** Support OpenRouter + Ollama behind abstraction
- **Rationale:** Maximum flexibility, avoid vendor lock-in, self-hosted option
- **Default:** OpenRouter with GPT-4o

### Video Avatar (ADR-004)
- **Decision:** Pre-recorded video clips mapped to triggers
- **Rationale:** No API costs, instant playback, validates concept without complexity
- **Future:** Hybrid approach with real-time generation for personalized content

## ADR Process

1. **Identify** - A significant decision is needed
2. **Document** - Create ADR with context, options, decision, consequences
3. **Review** - Team reviews and discusses
4. **Accept** - Decision is finalized and implemented
5. **Supersede** - If decision changes, create new ADR referencing the old

## Status Values

- **Proposed** - Under discussion
- **Accepted** - Decision made, being followed
- **Deprecated** - No longer relevant
- **Superseded** - Replaced by another ADR
