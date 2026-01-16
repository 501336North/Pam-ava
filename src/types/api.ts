/**
 * @fileoverview API Request/Response Types
 * Task 1.3: Core TypeScript Types for AVA MVP
 *
 * These types define the contract for API communication between
 * the frontend widget and the backend conversation service.
 */

/**
 * Valid roles for messages in a conversation.
 * - 'user': Message sent by the customer
 * - 'assistant': Message sent by the AI avatar
 */
export type MessageRole = 'user' | 'assistant';

/**
 * A single message in a conversation history.
 */
export interface ChatMessage {
  /** The role of the message sender */
  role: MessageRole;
  /** The text content of the message */
  content: string;
}

/**
 * Request payload for sending a message to the AI.
 */
export interface SendMessageRequest {
  /** The tenant identifier for multi-tenant support */
  tenantId: string;
  /** The user's message text */
  message: string;
  /** Optional conversation history for context */
  conversationHistory?: ChatMessage[];
}

/**
 * Types of actions the AI can suggest during a conversation.
 * - 'show_products': Display product recommendations
 * - 'add_to_cart': Add products to the shopping cart
 * - 'checkout': Redirect to checkout flow
 */
export type ConversationActionType = 'show_products' | 'add_to_cart' | 'checkout';

/**
 * An action suggested by the AI during conversation.
 */
export interface ConversationAction {
  /** The type of action to perform */
  type: ConversationActionType;
  /** Optional array of product IDs associated with this action */
  productIds?: string[];
}

/**
 * Summary information for a product displayed in conversation.
 */
export interface ProductSummary {
  /** Unique product identifier */
  id: string;
  /** Product display title */
  title: string;
  /** Optional product description */
  description?: string;
  /** Product price in the tenant's currency */
  price: number;
  /** Optional URL to product thumbnail image */
  thumbnail?: string;
  /** Optional variant ID for product variations */
  variantId?: string;
}

/**
 * Successful response from the conversation API.
 */
export interface ConversationResponse {
  /** The AI's response message */
  message: string;
  /** Optional action to perform based on the conversation */
  action?: ConversationAction;
  /** Trigger key for selecting the appropriate video clip */
  clipTrigger: string;
  /** Optional array of products to display */
  products?: ProductSummary[];
}

/**
 * Error response from the AI conversation service.
 */
export interface AIErrorResponse {
  /** Human-readable error message */
  error: string;
  /** Machine-readable error code */
  code: string;
  /** Trigger key for error-state video clip */
  clipTrigger: string;
}
