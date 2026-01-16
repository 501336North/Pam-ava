/**
 * Prisma Seed Script
 * Seeds the database with demo tenant data for development
 */

import { PrismaClient } from '../src/generated/prisma/client';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

// Get directory name in ESM context
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create adapter with absolute path to database
const dbPath = path.resolve(__dirname, '..', 'dev.db');
const adapter = new PrismaBetterSqlite3({ url: `file:${dbPath}` });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Seeding database...');

  // Check if demo tenant already exists
  const existingTenant = await prisma.tenant.findUnique({
    where: { slug: 'demo' },
  });

  if (existingTenant) {
    console.log('Demo tenant already exists, skipping seed.');
    return;
  }

  // Create demo tenant with settings and video clips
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
          {
            triggerKey: 'welcome',
            displayName: 'Welcome',
            filePath: '/clips/welcome.mp4',
            durationMs: 5000,
          },
          {
            triggerKey: 'thinking',
            displayName: 'Thinking',
            filePath: '/clips/thinking.mp4',
            durationMs: 3000,
          },
          {
            triggerKey: 'found_products',
            displayName: 'Found Products',
            filePath: '/clips/found.mp4',
            durationMs: 4000,
          },
          {
            triggerKey: 'added_to_cart',
            displayName: 'Added to Cart',
            filePath: '/clips/cart.mp4',
            durationMs: 3000,
          },
          {
            triggerKey: 'checkout_prompt',
            displayName: 'Checkout',
            filePath: '/clips/checkout.mp4',
            durationMs: 4000,
          },
          {
            triggerKey: 'goodbye',
            displayName: 'Goodbye',
            filePath: '/clips/goodbye.mp4',
            durationMs: 3000,
          },
          {
            triggerKey: 'fallback',
            displayName: 'Fallback',
            filePath: '/clips/fallback.mp4',
            durationMs: 2000,
          },
        ],
      },
    },
    include: {
      settings: true,
      videoClips: true,
    },
  });

  console.log('Seeded demo tenant:', tenant.slug);
  console.log('  - Settings:', tenant.settings?.aiProvider, tenant.settings?.aiModel);
  console.log('  - Video clips:', tenant.videoClips.length);
}

main()
  .catch((error) => {
    console.error('Error seeding database:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
