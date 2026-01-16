# AVA MVP - API Design

## Overview

This document defines the API contracts for the AVA MVP. Custom APIs complement Medusa's existing store APIs.

## Consumers

| Consumer | Endpoints Used |
|----------|----------------|
| Storefront (Next.js) | Tenant, Conversation, Clips (read), Medusa Store |
| Admin Dashboard | Clips (write), Settings, Medusa Admin |

## Base URL

- Development: `http://localhost:3000/api/v1`
- Production: `https://ava.example.com/api/v1`

---

## OpenAPI Specification

```yaml
openapi: 3.0.3
info:
  title: AVA API
  description: AI Virtual Sales Agent API
  version: 1.0.0

servers:
  - url: http://localhost:3000/api/v1
    description: Development
  - url: https://ava.example.com/api/v1
    description: Production

paths:
  # ============================================
  # TENANT API
  # ============================================
  /tenants/{slug}:
    get:
      summary: Get tenant by slug
      operationId: getTenant
      tags: [Tenants]
      parameters:
        - name: slug
          in: path
          required: true
          schema:
            type: string
          example: acme
      responses:
        '200':
          description: Tenant found
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/TenantResponse'
        '404':
          description: Tenant not found
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/ErrorResponse'

  # ============================================
  # CONVERSATION API
  # ============================================
  /conversations/messages:
    post:
      summary: Send message and get AI response
      operationId: sendMessage
      tags: [Conversations]
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/SendMessageRequest'
      responses:
        '200':
          description: AI response
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/ConversationResponse'
        '400':
          description: Invalid request
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/ErrorResponse'
        '500':
          description: AI provider error
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/AIErrorResponse'

  # ============================================
  # VIDEO CLIPS API (Public)
  # ============================================
  /clips:
    get:
      summary: List all clips for tenant
      operationId: listClips
      tags: [Clips]
      parameters:
        - name: tenantId
          in: query
          required: true
          schema:
            type: string
            format: uuid
      responses:
        '200':
          description: List of clips
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/ClipListResponse'

  /clips/{triggerKey}:
    get:
      summary: Get clip by trigger key
      operationId: getClipByTrigger
      tags: [Clips]
      parameters:
        - name: triggerKey
          in: path
          required: true
          schema:
            type: string
          example: welcome
        - name: tenantId
          in: query
          required: true
          schema:
            type: string
            format: uuid
      responses:
        '200':
          description: Clip found
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/ClipResponse'
        '404':
          description: Clip not found
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/ClipNotFoundResponse'

  # ============================================
  # ADMIN API - Clips
  # ============================================
  /admin/clips:
    post:
      summary: Upload new video clip
      operationId: createClip
      tags: [Admin - Clips]
      security:
        - bearerAuth: []
      requestBody:
        required: true
        content:
          multipart/form-data:
            schema:
              $ref: '#/components/schemas/CreateClipRequest'
      responses:
        '201':
          description: Clip created
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/ClipResponse'
        '400':
          description: Invalid request
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/ErrorResponse'
        '401':
          description: Unauthorized
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/ErrorResponse'

  /admin/clips/{id}:
    put:
      summary: Update video clip
      operationId: updateClip
      tags: [Admin - Clips]
      security:
        - bearerAuth: []
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: string
            format: uuid
      requestBody:
        required: true
        content:
          multipart/form-data:
            schema:
              $ref: '#/components/schemas/UpdateClipRequest'
      responses:
        '200':
          description: Clip updated
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/ClipResponse'
        '404':
          description: Clip not found
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/ErrorResponse'

    delete:
      summary: Delete video clip
      operationId: deleteClip
      tags: [Admin - Clips]
      security:
        - bearerAuth: []
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: string
            format: uuid
      responses:
        '204':
          description: Clip deleted
        '404':
          description: Clip not found
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/ErrorResponse'

  # ============================================
  # ADMIN API - Settings
  # ============================================
  /admin/settings:
    get:
      summary: Get tenant AI settings
      operationId: getSettings
      tags: [Admin - Settings]
      security:
        - bearerAuth: []
      parameters:
        - name: tenantId
          in: query
          required: true
          schema:
            type: string
            format: uuid
      responses:
        '200':
          description: Settings retrieved
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/SettingsResponse'

    put:
      summary: Update tenant AI settings
      operationId: updateSettings
      tags: [Admin - Settings]
      security:
        - bearerAuth: []
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/UpdateSettingsRequest'
      responses:
        '200':
          description: Settings updated
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/SettingsResponse'
        '400':
          description: Invalid configuration
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/ErrorResponse'

components:
  securitySchemes:
    bearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT

  schemas:
    # ============================================
    # TENANT SCHEMAS
    # ============================================
    TenantResponse:
      type: object
      required: [id, slug, name]
      properties:
        id:
          type: string
          format: uuid
        slug:
          type: string
          example: acme
        name:
          type: string
          example: Acme Store
        welcomeMessage:
          type: string
          example: "Hi! Welcome to Acme Store. How can I help you today?"

    # ============================================
    # CONVERSATION SCHEMAS
    # ============================================
    SendMessageRequest:
      type: object
      required: [tenantId, message]
      properties:
        tenantId:
          type: string
          format: uuid
        message:
          type: string
          maxLength: 2000
          example: "I'm looking for a gift for my mom"
        conversationHistory:
          type: array
          items:
            $ref: '#/components/schemas/ChatMessage'

    ChatMessage:
      type: object
      required: [role, content]
      properties:
        role:
          type: string
          enum: [user, assistant]
        content:
          type: string

    ConversationResponse:
      type: object
      required: [message, clipTrigger]
      properties:
        message:
          type: string
          example: "Here are some great gift options!"
        action:
          $ref: '#/components/schemas/ConversationAction'
        clipTrigger:
          type: string
          example: found_products
        products:
          type: array
          items:
            $ref: '#/components/schemas/ProductSummary'

    ConversationAction:
      type: object
      properties:
        type:
          type: string
          enum: [show_products, add_to_cart, checkout]
        productIds:
          type: array
          items:
            type: string

    ProductSummary:
      type: object
      required: [id, title, price]
      properties:
        id:
          type: string
        title:
          type: string
        description:
          type: string
        price:
          type: integer
          description: Price in cents
        thumbnail:
          type: string
        variantId:
          type: string

    AIErrorResponse:
      type: object
      required: [error, code, clipTrigger]
      properties:
        error:
          type: string
          example: "I'm having trouble right now, please try again"
        code:
          type: string
          example: AI_PROVIDER_ERROR
        clipTrigger:
          type: string
          example: fallback

    # ============================================
    # CLIP SCHEMAS
    # ============================================
    ClipResponse:
      type: object
      required: [id, triggerKey, url]
      properties:
        id:
          type: string
          format: uuid
        triggerKey:
          type: string
          example: welcome
        displayName:
          type: string
          example: Welcome Greeting
        url:
          type: string
          example: /clips/tenant-abc/welcome.mp4
        durationMs:
          type: integer
          example: 5000

    ClipListResponse:
      type: object
      required: [clips]
      properties:
        clips:
          type: array
          items:
            $ref: '#/components/schemas/ClipResponse'

    ClipNotFoundResponse:
      type: object
      required: [error, code]
      properties:
        error:
          type: string
          example: Clip not found
        code:
          type: string
          example: CLIP_NOT_FOUND
        fallbackTrigger:
          type: string
          example: fallback

    CreateClipRequest:
      type: object
      required: [tenantId, triggerKey, file]
      properties:
        tenantId:
          type: string
          format: uuid
        triggerKey:
          type: string
          example: welcome
        displayName:
          type: string
          example: Welcome Greeting
        file:
          type: string
          format: binary

    UpdateClipRequest:
      type: object
      properties:
        triggerKey:
          type: string
        displayName:
          type: string
        file:
          type: string
          format: binary

    # ============================================
    # SETTINGS SCHEMAS
    # ============================================
    SettingsResponse:
      type: object
      required: [tenantId, aiProvider, aiModel]
      properties:
        tenantId:
          type: string
          format: uuid
        aiProvider:
          type: string
          enum: [openrouter, ollama]
        aiModel:
          type: string
          example: openai/gpt-4o
        hasApiKey:
          type: boolean
        ollamaBaseUrl:
          type: string
          nullable: true

    UpdateSettingsRequest:
      type: object
      required: [tenantId, aiProvider, aiModel]
      properties:
        tenantId:
          type: string
          format: uuid
        aiProvider:
          type: string
          enum: [openrouter, ollama]
        aiModel:
          type: string
          example: openai/gpt-4o
        aiApiKey:
          type: string
          description: Required for OpenRouter
        ollamaBaseUrl:
          type: string
          description: Required for Ollama

    # ============================================
    # COMMON SCHEMAS
    # ============================================
    ErrorResponse:
      type: object
      required: [error]
      properties:
        error:
          type: string
        code:
          type: string
        details:
          type: object
```

---

## TypeScript Types

```typescript
// ============================================
// TENANT TYPES
// ============================================
export interface Tenant {
  id: string;
  slug: string;
  name: string;
  welcomeMessage?: string;
}

// ============================================
// CONVERSATION TYPES
// ============================================
export type MessageRole = 'user' | 'assistant';

export interface ChatMessage {
  role: MessageRole;
  content: string;
}

export interface SendMessageRequest {
  tenantId: string;
  message: string;
  conversationHistory?: ChatMessage[];
}

export type ConversationActionType = 'show_products' | 'add_to_cart' | 'checkout';

export interface ConversationAction {
  type: ConversationActionType;
  productIds?: string[];
}

export interface ProductSummary {
  id: string;
  title: string;
  description?: string;
  price: number; // in cents
  thumbnail?: string;
  variantId?: string;
}

export interface ConversationResponse {
  message: string;
  action?: ConversationAction;
  clipTrigger: string;
  products?: ProductSummary[];
}

export interface AIErrorResponse {
  error: string;
  code: string;
  clipTrigger: string;
}

// ============================================
// CLIP TYPES
// ============================================
export interface VideoClip {
  id: string;
  triggerKey: string;
  displayName?: string;
  url: string;
  durationMs?: number;
}

export interface ClipListResponse {
  clips: VideoClip[];
}

export interface ClipNotFoundResponse {
  error: string;
  code: 'CLIP_NOT_FOUND';
  fallbackTrigger: string;
}

export interface CreateClipRequest {
  tenantId: string;
  triggerKey: string;
  displayName?: string;
  file: File;
}

export interface UpdateClipRequest {
  triggerKey?: string;
  displayName?: string;
  file?: File;
}

// ============================================
// SETTINGS TYPES
// ============================================
export type AIProvider = 'openrouter' | 'ollama';

export interface TenantSettings {
  tenantId: string;
  aiProvider: AIProvider;
  aiModel: string;
  hasApiKey?: boolean;
  ollamaBaseUrl?: string | null;
}

export interface UpdateSettingsRequest {
  tenantId: string;
  aiProvider: AIProvider;
  aiModel: string;
  aiApiKey?: string; // Required for OpenRouter
  ollamaBaseUrl?: string; // Required for Ollama
}

// ============================================
// ERROR TYPES
// ============================================
export interface ErrorResponse {
  error: string;
  code?: string;
  details?: Record<string, unknown>;
}

// ============================================
// API CLIENT INTERFACES (for mocking in tests)
// ============================================
export interface TenantAPI {
  getTenant(slug: string): Promise<Tenant>;
}

export interface ConversationAPI {
  sendMessage(request: SendMessageRequest): Promise<ConversationResponse>;
}

export interface ClipsAPI {
  listClips(tenantId: string): Promise<ClipListResponse>;
  getClipByTrigger(tenantId: string, triggerKey: string): Promise<VideoClip>;
}

export interface AdminClipsAPI {
  createClip(request: CreateClipRequest): Promise<VideoClip>;
  updateClip(id: string, request: UpdateClipRequest): Promise<VideoClip>;
  deleteClip(id: string): Promise<void>;
}

export interface AdminSettingsAPI {
  getSettings(tenantId: string): Promise<TenantSettings>;
  updateSettings(request: UpdateSettingsRequest): Promise<TenantSettings>;
}
```

---

## Endpoint Summary

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/tenants/{slug}` | No | Resolve tenant |
| POST | `/conversations/messages` | No | Chat with AI |
| GET | `/clips` | No | List clips for tenant |
| GET | `/clips/{triggerKey}` | No | Get specific clip |
| POST | `/admin/clips` | Yes | Upload clip |
| PUT | `/admin/clips/{id}` | Yes | Update clip |
| DELETE | `/admin/clips/{id}` | Yes | Delete clip |
| GET | `/admin/settings` | Yes | Get AI settings |
| PUT | `/admin/settings` | Yes | Update AI settings |

## Medusa Endpoints (Existing)

These are provided by Medusa and used directly:

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/store/products` | List products (filtered by tenant metadata) |
| GET | `/store/products/{id}` | Get product details |
| POST | `/store/carts` | Create cart |
| POST | `/store/carts/{id}/line-items` | Add item to cart |
| DELETE | `/store/carts/{id}/line-items/{line_id}` | Remove from cart |
| POST | `/store/carts/{id}/complete` | Complete checkout |

---

## Traceability

| Endpoint | User Stories | Acceptance Criteria |
|----------|-------------|---------------------|
| GET /tenants/{slug} | US-010 | AC-010.1, AC-010.2 |
| POST /conversations/messages | US-001, US-002, US-011, US-012 | AC-001.1, AC-002.1, AC-002.2, AC-002.3 |
| GET /clips | US-005 | AC-005.1 |
| GET /clips/{triggerKey} | US-005, US-012 | AC-005.1, AC-005.2, AC-012.1, AC-012.2 |
| POST /admin/clips | US-008 | AC-008.1 |
| PUT /admin/clips/{id} | US-008 | AC-008.2 |
| GET /admin/settings | US-009 | - |
| PUT /admin/settings | US-009 | AC-009.1, AC-009.2 |

---

*API design complete: 2026-01-16*
*Source: .oss/dev/active/ava-mvp/REQUIREMENTS.md*
*Next step: `/oss:data-model` for database schema*
