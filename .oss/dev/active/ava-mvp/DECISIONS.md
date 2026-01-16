# Technical Decisions Log: AVA MVP

This document tracks technical decisions made during implementation.

## Format

```
### DECISION-XXX: [Title]
**Date:** YYYY-MM-DD
**Context:** Why this decision was needed
**Decision:** What was decided
**Rationale:** Why this choice
```

---

## Architecture Decisions

See `decisions/` directory for formal ADRs:
- ADR-001: Query Parameter Multi-Tenancy
- ADR-002: Database Separation
- ADR-003: AI Provider Abstraction
- ADR-004: Pre-Recorded Video Clips

---

## Implementation Decisions

*Decisions made during build phase will be logged here*

### DECISION-001: [Template]
**Date:** -
**Context:** -
**Decision:** -
**Rationale:** -

---

## Deferred Decisions

| Topic | Reason | Revisit When |
|-------|--------|--------------|
| RAG/Embeddings | MVP uses pre-loaded context | Product catalog > 100 items |
| Custom domains | Query param validates multi-tenancy | Post-MVP, enterprise customers |
| Real-time avatar | Pre-recorded validates concept | Post-MVP, funding secured |
| User accounts | Session storage sufficient | Need conversation history persistence |

---

*Updated during implementation*
