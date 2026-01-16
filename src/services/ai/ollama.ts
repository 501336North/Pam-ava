/**
 * @fileoverview Ollama AI Provider
 * Task 2.2: AIProviderAdapter
 *
 * Implements the AIProvider interface for Ollama API.
 */

import type {
  AIProvider,
  AIRequest,
  AIResponse,
  OllamaConfig,
  HttpClient,
} from './types';
import { FALLBACK_RESPONSE } from './types';
import { buildSystemMessage, parseAIResponse } from './utils';

interface OllamaMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface OllamaRequest {
  model: string;
  messages: OllamaMessage[];
  stream: boolean;
}

interface OllamaResponse {
  message?: {
    content: string;
  };
}

/**
 * AI provider implementation for Ollama API.
 */
export class OllamaProvider implements AIProvider {
  private readonly config: OllamaConfig;
  private readonly httpClient: HttpClient;

  constructor(config: OllamaConfig, httpClient?: HttpClient) {
    this.config = config;
    this.httpClient = httpClient || createDefaultHttpClient();
  }

  async chat(request: AIRequest): Promise<AIResponse> {
    try {
      const url = `${this.config.baseUrl}/api/chat`;

      const systemMessage = buildSystemMessage(request.systemPrompt, request.productContext);

      const messages: OllamaMessage[] = [
        { role: 'system', content: systemMessage },
        ...request.messages.map((m) => ({
          role: m.role as 'user' | 'assistant',
          content: m.content,
        })),
      ];

      const body: OllamaRequest = {
        model: this.config.model,
        messages,
        stream: false,
      };

      const headers = {
        'Content-Type': 'application/json',
      };

      const response = await this.httpClient.post<OllamaResponse>(url, body, headers);

      if (!response.message?.content) {
        return FALLBACK_RESPONSE;
      }

      return parseAIResponse(response.message.content);
    } catch (error) {
      console.error('Ollama API error:', error);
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
