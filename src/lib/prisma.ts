import { PrismaClient } from '../generated/prisma/client';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

/**
 * Prisma Client Singleton for AVA
 * Uses better-sqlite3 adapter for Prisma 7.x compatibility
 */

// Get directory name in ESM context
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Determine database path - use absolute path for consistency
const getDatabasePath = (): string => {
  const dbPath = process.env.DATABASE_URL || 'file:./dev.db';
  // Strip 'file:' prefix if present
  const relativePath = dbPath.replace(/^file:/, '');

  // If it's a relative path starting with './', resolve it from project root (not prisma directory)
  if (relativePath.startsWith('./') || relativePath.startsWith('.\\')) {
    // __dirname is src/lib, so we go up 2 levels to get to project root
    const projectRoot = path.resolve(__dirname, '..', '..');
    return path.resolve(projectRoot, relativePath.substring(2));
  }

  return relativePath;
};

// Create the SQLite adapter
const createAdapter = () => {
  const dbPath = getDatabasePath();
  return new PrismaBetterSqlite3({ url: `file:${dbPath}` });
};

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    adapter: createAdapter(),
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

export default prisma;
