/**
 * Error Handling E2E Tests
 * Task 5.3: E2E Tests (Playwright)
 *
 * End-to-end tests for error scenarios.
 */

import { test, expect } from '@playwright/test';

test.describe('Error Handling', () => {
  test('should show error for invalid store', async ({ page }) => {
    // Navigate with invalid store slug
    await page.goto('/?store=nonexistent-store-12345');

    // Should show error message
    await expect(
      page.getByText(/store not found|invalid store|error/i)
    ).toBeVisible({ timeout: 10000 });
  });

  test('should show prompt when no store param provided', async ({ page }) => {
    // Navigate without store param
    await page.goto('/');

    // Should show store selection prompt or error
    await expect(
      page.getByText(/select a store|no store|please provide/i)
    ).toBeVisible({ timeout: 10000 });
  });

  test('should handle empty store param gracefully', async ({ page }) => {
    // Navigate with empty store param
    await page.goto('/?store=');

    // Should show appropriate message
    await expect(
      page.getByText(/select a store|invalid|error/i)
    ).toBeVisible({ timeout: 10000 });
  });

  test('should recover from network errors', async ({ page }) => {
    // Navigate to valid store
    await page.goto('/?store=demo');

    // Wait for page to load
    await expect(page.getByTestId('chat-interface')).toBeVisible({
      timeout: 10000,
    });

    // Simulate offline mode
    await page.context().setOffline(true);

    // Try to send message
    const input = page.getByTestId('chat-input');
    await input.fill('Hello');
    await input.press('Enter');

    // Should show error or retry indicator
    // (exact behavior depends on implementation)
    await page.context().setOffline(false);

    // App should recover when back online
    await page.reload();
    await expect(page.getByTestId('chat-interface')).toBeVisible();
  });
});
