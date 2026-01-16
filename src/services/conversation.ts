/**
 * @fileoverview ConversationService
 * Task 2.5: Orchestrate conversation flow
 *
 * Coordinates AI responses, product context, and video clip resolution
 * to process conversation messages.
 */

import type { AIProvider, AIResponse, FALLBACK_RESPONSE } from '@/services/ai/types';
import type { ProductContextBuilder, ProductContext } from '@/services/product-context';
import type { VideoClipResolver } from '@/services/video-clip-resolver';
import type {
  SendMessageRequest,
  ConversationResponse,
  ChatMessage,
  ConversationAction,
  ProductSummary,
} from '@/types';

/**
 * Default system prompt for the AI sales assistant.
 */
const SYSTEM_PROMPT = `You are AVA, a friendly AI shopping assistant. Your goal is to help customers find products they'll love.

Guidelines:
- Be conversational and helpful
- Ask clarifying questions when needed
- Recommend products based on customer needs
- When showing products, include their IDs in your response
- You can suggest actions: show_products, add_to_cart, checkout

Respond in JSON format:
{
  "message": "Your response to the customer",
  "action": "show_products" | "add_to_cart" | "checkout" | null,
  "clipTrigger": "welcome" | "found_products" | "added_to_cart" | "thinking" | "apologize" | null,
  "productIds": ["id1", "id2"] // when showing or adding products
}`;

/**
 * Fallback response when AI fails.
 */
const FALLBACK_MESSAGE =
  "I'm sorry, I'm having trouble processing your request right now. Could you please try again?";

/**
 * Service for processing conversation messages.
 */
export class ConversationService {
  constructor(
    private readonly aiProvider: AIProvider,
    private readonly productContextBuilder: ProductContextBuilder,
    private readonly videoClipResolver: VideoClipResolver
  ) {}

  /**
   * Process a message from the user and return a response.
   *
   * @param request - The message request
   * @returns The conversation response
   */
  async processMessage(request: SendMessageRequest): Promise<ConversationResponse> {
    try {
      // Build product context for the tenant
      const productContext = await this.productContextBuilder.buildProductContext(request.tenantId);

      // Build message history including the new message
      const messages: ChatMessage[] = [
        ...(request.conversationHistory || []),
        { role: 'user', content: request.message },
      ];

      // Send to AI provider
      const aiResponse = await this.aiProvider.chat({
        messages,
        productContext: productContext.formattedContext,
        systemPrompt: SYSTEM_PROMPT,
      });

      // Resolve video clip
      const clip = await this.videoClipResolver.resolveClip(aiResponse, request.tenantId);

      // Build the response
      return this.buildResponse(aiResponse, productContext, clip?.triggerKey || 'talking');
    } catch (error) {
      console.error('Conversation processing error:', error);

      // Resolve an error clip
      const errorClip = await this.videoClipResolver.resolveClip(
        { message: FALLBACK_MESSAGE, clipTrigger: 'apologize' },
        request.tenantId
      );

      return {
        message: FALLBACK_MESSAGE,
        clipTrigger: errorClip?.triggerKey || 'apologize',
      };
    }
  }

  /**
   * Build the conversation response from AI response and context.
   */
  private buildResponse(
    aiResponse: AIResponse,
    productContext: ProductContext,
    clipTrigger: string
  ): ConversationResponse {
    const response: ConversationResponse = {
      message: aiResponse.message,
      clipTrigger,
    };

    // Add action if present
    if (aiResponse.action) {
      response.action = aiResponse.action;

      if (aiResponse.productIds && aiResponse.productIds.length > 0) {
        response.action.productIds = aiResponse.productIds;
      }

      // Include product details when showing products
      if (aiResponse.action.type === 'show_products' && aiResponse.productIds) {
        response.products = this.filterProducts(productContext.products, aiResponse.productIds);
      }
    }

    return response;
  }

  /**
   * Filter products by IDs.
   */
  private filterProducts(products: ProductSummary[], ids: string[]): ProductSummary[] {
    const idSet = new Set(ids);
    return products.filter((p) => idSet.has(p.id));
  }
}
