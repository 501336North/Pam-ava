/**
 * AVA Type Definitions
 * These types supplement Prisma's generated types where SQLite limitations apply
 */

/**
 * AI Provider types supported by AVA
 * Note: Stored as string in SQLite since it doesn't support enums
 */
export const AIProvider = {
  OPENROUTER: 'OPENROUTER',
  OLLAMA: 'OLLAMA',
} as const;

export type AIProvider = (typeof AIProvider)[keyof typeof AIProvider];

/**
 * Validates if a string is a valid AIProvider
 */
export function isValidAIProvider(value: string): value is AIProvider {
  return Object.values(AIProvider).includes(value as AIProvider);
}
