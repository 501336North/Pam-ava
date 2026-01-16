# AVA MVP - Data Model Design

## Overview

This document defines the database schema for AVA MVP custom entities. Medusa handles e-commerce entities (Product, Cart, Order) - this schema covers AVA-specific multi-tenant and avatar functionality.

## Architecture Decision

**Approach:** Separate Prisma database for AVA entities

| Component | Database | ORM |
|-----------|----------|-----|
| AVA (Tenant, Clips, Settings) | PostgreSQL (ava_db) | Prisma |
| Medusa (Products, Cart, Orders) | PostgreSQL (medusa_db) | MikroORM |

**Rationale:**
- Clean separation of concerns
- AVA frontend can operate independently
- Medusa can be upgraded without affecting AVA schema
- Simpler for MVP - no Medusa customization needed

**Integration Point:** Products linked to tenants via Medusa metadata field `tenant_id`

---

## Entities

| Entity | Description | Key Attributes |
|--------|-------------|----------------|
| Tenant | Store/brand in multi-tenant system | id, slug, name |
| VideoClip | Pre-recorded avatar video | triggerKey, filePath, tenantId |
| TenantSettings | AI provider configuration | aiProvider, aiModel, tenantId |

---

## Relationships

```
┌─────────────┐
│   Tenant    │
├─────────────┤
│ id (PK)     │
│ slug        │◄─────────────────────────────────────┐
│ name        │                                       │
│ welcomeMsg  │                                       │
│ createdAt   │                                       │
│ updatedAt   │                                       │
└─────────────┘                                       │
       │                                              │
       │ 1:N                              1:1         │
       ▼                                              │
┌─────────────────┐                    ┌──────────────────┐
│   VideoClip     │                    │ TenantSettings   │
├─────────────────┤                    ├──────────────────┤
│ id (PK)         │                    │ id (PK)          │
│ tenantId (FK)   │────────────────────│ tenantId (FK)    │
│ triggerKey      │                    │ aiProvider       │
│ displayName     │                    │ aiModel          │
│ filePath        │                    │ aiApiKey (enc)   │
│ durationMs      │                    │ ollamaBaseUrl    │
│ createdAt       │                    │ createdAt        │
│ updatedAt       │                    │ updatedAt        │
└─────────────────┘                    └──────────────────┘


┌─────────────────────────────────────────────────────────┐
│                    Medusa Database                       │
├─────────────────────────────────────────────────────────┤
│  Product (metadata.tenant_id → Tenant.id)               │
│  Cart, Order, Customer (standard Medusa)                │
└─────────────────────────────────────────────────────────┘
```

---

## Prisma Schema

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ============================================
// TENANT
// ============================================
model Tenant {
  id             String   @id @default(uuid())
  slug           String   @unique
  name           String
  welcomeMessage String?  @map("welcome_message")
  createdAt      DateTime @default(now()) @map("created_at")
  updatedAt      DateTime @updatedAt @map("updated_at")

  // Relations
  videoClips VideoClip[]
  settings   TenantSettings?

  @@index([slug])
  @@map("tenants")
}

// ============================================
// VIDEO CLIP
// ============================================
model VideoClip {
  id          String   @id @default(uuid())
  tenantId    String   @map("tenant_id")
  triggerKey  String   @map("trigger_key")
  displayName String?  @map("display_name")
  filePath    String   @map("file_path")
  durationMs  Int?     @map("duration_ms")
  createdAt   DateTime @default(now()) @map("created_at")
  updatedAt   DateTime @updatedAt @map("updated_at")

  // Relations
  tenant Tenant @relation(fields: [tenantId], references: [id], onDelete: Cascade)

  // Unique constraint: one clip per trigger per tenant
  @@unique([tenantId, triggerKey])
  @@index([tenantId])
  @@index([triggerKey])
  @@map("video_clips")
}

// ============================================
// TENANT SETTINGS
// ============================================
model TenantSettings {
  id            String     @id @default(uuid())
  tenantId      String     @unique @map("tenant_id")
  aiProvider    AIProvider @default(OPENROUTER) @map("ai_provider")
  aiModel       String     @default("openai/gpt-4o") @map("ai_model")
  aiApiKey      String?    @map("ai_api_key") // Encrypted
  ollamaBaseUrl String?    @map("ollama_base_url")
  createdAt     DateTime   @default(now()) @map("created_at")
  updatedAt     DateTime   @updatedAt @map("updated_at")

  // Relations
  tenant Tenant @relation(fields: [tenantId], references: [id], onDelete: Cascade)

  @@index([tenantId])
  @@map("tenant_settings")
}

// ============================================
// ENUMS
// ============================================
enum AIProvider {
  OPENROUTER
  OLLAMA
}
```

---

## Constraints

| Constraint | Table | Column(s) | Type | Description |
|------------|-------|-----------|------|-------------|
| tenants_slug_key | tenants | slug | UNIQUE | No duplicate store slugs |
| video_clips_tenant_trigger_key | video_clips | tenant_id, trigger_key | UNIQUE | One clip per trigger per tenant |
| tenant_settings_tenant_id_key | tenant_settings | tenant_id | UNIQUE | One settings record per tenant |

## Cascade Deletes

| Parent | Child | On Delete | Reason |
|--------|-------|-----------|--------|
| Tenant | VideoClip | CASCADE | Clips belong to tenant |
| Tenant | TenantSettings | CASCADE | Settings belong to tenant |

---

## Indexes

| Table | Column(s) | Type | Purpose |
|-------|-----------|------|---------|
| tenants | slug | UNIQUE | Tenant lookup by slug |
| video_clips | tenant_id | INDEX | List clips by tenant |
| video_clips | trigger_key | INDEX | Lookup clip by trigger |
| video_clips | (tenant_id, trigger_key) | UNIQUE | Unique clip per trigger |
| tenant_settings | tenant_id | UNIQUE | Settings lookup |

---

## Medusa Product Extension

Products in Medusa are linked to tenants via metadata. No schema change needed - just filtering.

```typescript
// When creating a product in Medusa Admin
const product = await medusaClient.admin.products.create({
  title: "Silk Scarf",
  // ... other fields
  metadata: {
    tenant_id: "uuid-of-tenant"  // Link to AVA tenant
  }
});

// When fetching products for a tenant
const products = await medusaClient.products.list({
  metadata: {
    tenant_id: tenantId
  }
});
```

---

## TypeScript Types (Generated)

```typescript
// Types that Prisma will generate

export interface Tenant {
  id: string;
  slug: string;
  name: string;
  welcomeMessage: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface VideoClip {
  id: string;
  tenantId: string;
  triggerKey: string;
  displayName: string | null;
  filePath: string;
  durationMs: number | null;
  createdAt: Date;
  updatedAt: Date;
}

export type AIProvider = 'OPENROUTER' | 'OLLAMA';

export interface TenantSettings {
  id: string;
  tenantId: string;
  aiProvider: AIProvider;
  aiModel: string;
  aiApiKey: string | null;
  ollamaBaseUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
}
```

---

## Repository Interfaces (for London TDD)

```typescript
// Interfaces for mocking in tests

export interface TenantRepository {
  findBySlug(slug: string): Promise<Tenant | null>;
  findById(id: string): Promise<Tenant | null>;
  create(data: CreateTenantData): Promise<Tenant>;
  update(id: string, data: UpdateTenantData): Promise<Tenant>;
  delete(id: string): Promise<void>;
}

export interface VideoClipRepository {
  findByTenantId(tenantId: string): Promise<VideoClip[]>;
  findByTriggerKey(tenantId: string, triggerKey: string): Promise<VideoClip | null>;
  create(data: CreateVideoClipData): Promise<VideoClip>;
  update(id: string, data: UpdateVideoClipData): Promise<VideoClip>;
  delete(id: string): Promise<void>;
}

export interface TenantSettingsRepository {
  findByTenantId(tenantId: string): Promise<TenantSettings | null>;
  upsert(data: UpsertTenantSettingsData): Promise<TenantSettings>;
}
```

---

## Migration Plan

### Initial Migration

```bash
# Create initial migration
npx prisma migrate dev --name init_ava_schema
```

Generated SQL:
```sql
-- CreateEnum
CREATE TYPE "AIProvider" AS ENUM ('OPENROUTER', 'OLLAMA');

-- CreateTable
CREATE TABLE "tenants" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "welcome_message" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tenants_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "video_clips" (
    "id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "trigger_key" TEXT NOT NULL,
    "display_name" TEXT,
    "file_path" TEXT NOT NULL,
    "duration_ms" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "video_clips_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tenant_settings" (
    "id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "ai_provider" "AIProvider" NOT NULL DEFAULT 'OPENROUTER',
    "ai_model" TEXT NOT NULL DEFAULT 'openai/gpt-4o',
    "ai_api_key" TEXT,
    "ollama_base_url" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tenant_settings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "tenants_slug_key" ON "tenants"("slug");
CREATE INDEX "tenants_slug_idx" ON "tenants"("slug");

-- CreateIndex
CREATE INDEX "video_clips_tenant_id_idx" ON "video_clips"("tenant_id");
CREATE INDEX "video_clips_trigger_key_idx" ON "video_clips"("trigger_key");
CREATE UNIQUE INDEX "video_clips_tenant_id_trigger_key_key" ON "video_clips"("tenant_id", "trigger_key");

-- CreateIndex
CREATE UNIQUE INDEX "tenant_settings_tenant_id_key" ON "tenant_settings"("tenant_id");
CREATE INDEX "tenant_settings_tenant_id_idx" ON "tenant_settings"("tenant_id");

-- AddForeignKey
ALTER TABLE "video_clips" ADD CONSTRAINT "video_clips_tenant_id_fkey"
  FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tenant_settings" ADD CONSTRAINT "tenant_settings_tenant_id_fkey"
  FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
```

---

## Seed Data

```typescript
// prisma/seed.ts

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Create demo tenant
  const tenant = await prisma.tenant.create({
    data: {
      slug: 'demo',
      name: 'Demo Store',
      welcomeMessage: 'Hi! Welcome to Demo Store. How can I help you today?',
      settings: {
        create: {
          aiProvider: 'OPENROUTER',
          aiModel: 'openai/gpt-4o',
        },
      },
      videoClips: {
        create: [
          { triggerKey: 'welcome', displayName: 'Welcome', filePath: '/clips/welcome.mp4', durationMs: 5000 },
          { triggerKey: 'thinking', displayName: 'Thinking', filePath: '/clips/thinking.mp4', durationMs: 3000 },
          { triggerKey: 'found_products', displayName: 'Found Products', filePath: '/clips/found.mp4', durationMs: 4000 },
          { triggerKey: 'added_to_cart', displayName: 'Added to Cart', filePath: '/clips/cart.mp4', durationMs: 3000 },
          { triggerKey: 'checkout_prompt', displayName: 'Checkout', filePath: '/clips/checkout.mp4', durationMs: 4000 },
          { triggerKey: 'goodbye', displayName: 'Goodbye', filePath: '/clips/goodbye.mp4', durationMs: 3000 },
          { triggerKey: 'fallback', displayName: 'Fallback', filePath: '/clips/fallback.mp4', durationMs: 2000 },
        ],
      },
    },
  });

  console.log('Seeded demo tenant:', tenant.slug);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
```

---

## Traceability

| Entity | User Stories | API Endpoints |
|--------|-------------|---------------|
| Tenant | US-010 | GET /tenants/{slug} |
| VideoClip | US-005, US-008, US-012 | GET /clips, POST/PUT/DELETE /admin/clips |
| TenantSettings | US-009 | GET/PUT /admin/settings |

---

*Data model designed: 2026-01-16*
*Source: .oss/dev/active/ava-mvp/API.md*
*Next step: `/oss:adr` to record architecture decisions*
