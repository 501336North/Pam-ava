# Implementation Notes: AVA MVP

## Quick Reference

### Commands
```bash
# Development
npm run dev          # Start Next.js dev server
npm run test         # Run Vitest
npm run test:watch   # Vitest watch mode
npm run lint         # ESLint
npm run typecheck    # TypeScript check

# Database
npx prisma migrate dev    # Run migrations
npx prisma db seed        # Seed demo data
npx prisma studio         # Open Prisma Studio

# Medusa
cd medusa-backend && npm run dev   # Start Medusa
```

### Environment Variables
```bash
# AVA Database
DATABASE_URL=postgresql://...

# Medusa
MEDUSA_BACKEND_URL=http://localhost:9000

# AI Providers
OPENROUTER_API_KEY=sk-or-...
OLLAMA_BASE_URL=http://localhost:11434
```

### Key Files
```
src/
├── app/                    # Next.js app router
│   ├── api/v1/            # API routes
│   └── page.tsx           # Main conversation page
├── components/            # React components
├── services/              # Business logic
├── repositories/          # Data access
├── lib/                   # Utilities
└── types/                 # TypeScript types
```

---

## Gotchas & Tips

*Add notes during implementation*

### Example
```
### Medusa Product Metadata
Medusa stores metadata as JSON. To filter by tenant:
- Store: `metadata: { tenant_id: "uuid" }`
- Query: Use Medusa's metadata filtering API
```

---

## Open Questions

- [ ] Question 1?
- [ ] Question 2?

---

## Links

- [Medusa Docs](https://docs.medusajs.com/)
- [OpenRouter API](https://openrouter.ai/docs)
- [Ollama API](https://github.com/ollama/ollama/blob/main/docs/api.md)
- [Prisma Docs](https://www.prisma.io/docs)
- [Vitest Docs](https://vitest.dev/)
- [Playwright Docs](https://playwright.dev/)

---

*Updated during implementation*
