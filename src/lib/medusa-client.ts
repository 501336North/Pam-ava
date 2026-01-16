/**
 * @fileoverview Medusa Client
 * Task 3.1: Medusa Backend Setup
 *
 * Client wrapper for interacting with Medusa e-commerce backend.
 * Implements the MedusaClient interface for ProductContextBuilder.
 */

import type { MedusaClient, MedusaProduct } from '@/services/product-context';
import type { HttpClient } from '@/services/ai/types';

/**
 * Configuration for Medusa client.
 */
export interface MedusaClientConfig {
  /** Base URL of the Medusa backend */
  baseUrl: string;
  /** Optional API key for authenticated requests */
  apiKey?: string;
}

/**
 * Response from Medusa products endpoint.
 */
interface MedusaProductsResponse {
  products: MedusaProduct[];
}

/**
 * Implementation of MedusaClient for interacting with Medusa API.
 */
export class MedusaClientImpl implements MedusaClient {
  private readonly config: MedusaClientConfig;
  private readonly httpClient: HttpClient;

  constructor(config: MedusaClientConfig, httpClient?: HttpClient) {
    this.config = config;
    this.httpClient = httpClient || createDefaultHttpClient();
  }

  /**
   * Get products filtered by tenant ID.
   */
  async getProducts(tenantId: string): Promise<MedusaProduct[]> {
    try {
      const url = `${this.config.baseUrl}/store/products`;
      const body = {
        metadata: { tenant_id: tenantId },
      };
      const headers = this.getHeaders();

      const response = await this.httpClient.post<MedusaProductsResponse>(url, body, headers);
      return response.products || [];
    } catch (error) {
      console.error('Medusa getProducts error:', error);
      return [];
    }
  }

  /**
   * Check if Medusa backend is healthy.
   */
  async checkHealth(): Promise<boolean> {
    try {
      const url = `${this.config.baseUrl}/health`;
      await this.httpClient.post(url, {}, this.getHeaders());
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Get headers for Medusa API requests.
   */
  private getHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (this.config.apiKey) {
      headers['x-medusa-access-token'] = this.config.apiKey;
    }

    return headers;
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

/**
 * Factory function to create a Medusa client.
 */
export function createMedusaClient(config: MedusaClientConfig): MedusaClientImpl {
  return new MedusaClientImpl(config);
}
