/**
 * @fileoverview OpenRouter AI Provider
 * Task 2.2: AIProviderAdapter
 *
 * Implements the AIProvider interface for OpenRouter API.
 */

import type {
  AIProvider,
  AIRequest,
  AIResponse,
  OpenRouterConfig,
  HttpClient,
} from './types';
import { FALLBACK_RESPONSE } from './types';
import { buildSystemMessage, parseAIResponse } from './utils';

const DEFAULT_BASE_URL = 'https://openrouter.ai/api';

interface OpenRouterMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface OpenRouterRequest {
  model: string;
  messages: OpenRouterMessage[];
}

interface OpenRouterResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
}

/**
 * AI provider implementation for OpenRouter API.
 */
export class OpenRouterProvider implements AIProvider {
  private readonly config: OpenRouterConfig;
  private readonly httpClient: HttpClient;

  constructor(config: OpenRouterConfig, httpClient?: HttpClient) {
    this.config = config;
    this.httpClient = httpClient || createDefaultHttpClient();
  }

  async chat(request: AIRequest): Promise<AIResponse> {
    try {
      const baseUrl = this.config.baseUrl || DEFAULT_BASE_URL;
      const url = `${baseUrl}/v1/chat/completions`;

      const systemMessage = buildSystemMessage(request.systemPrompt, request.productContext);

      const messages: OpenRouterMessage[] = [
        { role: 'system', content: systemMessage },
        ...request.messages.map((m) => ({
          role: m.role as 'user' | 'assistant',
          content: m.content,
        })),
      ];

      const body: OpenRouterRequest = {
        model: this.config.model,
        messages,
      };

      const headers = {
        'Authorization': `Bearer ${this.config.apiKey}`,
        'Content-Type': 'application/json',
      };

      const response = await this.httpClient.post<OpenRouterResponse>(url, body, headers);

      if (!response.choices || response.choices.length === 0) {
        return FALLBACK_RESPONSE;
      }

      const content = response.choices[0].message.content;
      return parseAIResponse(content);
    } catch (error) {
      console.error('OpenRouter API error:', error);
      return FALLBACK_RESPONSE;
    }
  }
}

/**
 * Creates a default HTTP client using fetch.
 */
function createDefaultHttpClient(): HttpClient {
  return {
    async post<T>(url: string, body: unknown, headers?: Record<string, string>): Promise<T> {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...headers,
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      return response.json();
    },
  };
}
