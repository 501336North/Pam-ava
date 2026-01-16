/**
 * Happy Path E2E Tests
 * Task 5.3: E2E Tests (Playwright)
 *
 * End-to-end test for the main conversation to checkout flow.
 */

import { test, expect } from '@playwright/test';

test.describe('Happy Path: Conversation to Checkout', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to the app with demo store
    await page.goto('/?store=demo');
  });

  test('should load the conversation page with video avatar', async ({ page }) => {
    // Video avatar should be visible
    await expect(page.getByTestId('video-avatar')).toBeVisible();

    // Chat interface should be visible
    await expect(page.getByTestId('chat-interface')).toBeVisible();

    // Cart toggle should be visible
    await expect(page.getByTestId('cart-toggle')).toBeVisible();
  });

  test('should display welcome message on load', async ({ page }) => {
    // Should show welcome message from AI
    await expect(
      page.getByText(/welcome|how can i help/i)
    ).toBeVisible({ timeout: 10000 });
  });

  test('should allow sending messages', async ({ page }) => {
    // Type a message
    const input = page.getByTestId('chat-input');
    await input.fill('Show me some products');
    await input.press('Enter');

    // Should show user message
    await expect(page.getByText('Show me some products')).toBeVisible();

    // Should show AI response
    await expect(
      page.getByTestId('chat-interface').locator('[data-role="assistant"]')
    ).toBeVisible({ timeout: 15000 });
  });

  test('should display products when requested', async ({ page }) => {
    // Ask for products
    const input = page.getByTestId('chat-input');
    await input.fill('What products do you have?');
    await input.press('Enter');

    // Wait for response with products
    await expect(
      page.locator('[data-testid^="product-card-"]').first()
    ).toBeVisible({ timeout: 15000 });
  });

  test('should add product to cart', async ({ page }) => {
    // First get products
    const input = page.getByTestId('chat-input');
    await input.fill('Show me products');
    await input.press('Enter');

    // Wait for products
    await expect(
      page.locator('[data-testid^="product-card-"]').first()
    ).toBeVisible({ timeout: 15000 });

    // Click Add to Cart on first product
    await page.locator('.add-to-cart-btn').first().click();

    // Cart badge should update
    await expect(page.getByTestId('cart-toggle')).toContainText('1');
  });

  test('should open cart drawer', async ({ page }) => {
    // Add something to cart first
    const input = page.getByTestId('chat-input');
    await input.fill('Show me products');
    await input.press('Enter');

    await expect(
      page.locator('[data-testid^="product-card-"]').first()
    ).toBeVisible({ timeout: 15000 });

    await page.locator('.add-to-cart-btn').first().click();

    // Open cart
    await page.getByTestId('cart-toggle').click();

    // Cart drawer should be visible
    await expect(page.getByTestId('cart-drawer')).toHaveClass(/open/);

    // Should show cart items
    await expect(
      page.locator('[data-testid^="cart-item-"]').first()
    ).toBeVisible();
  });

  test('should navigate to checkout', async ({ page }) => {
    // Add to cart
    const input = page.getByTestId('chat-input');
    await input.fill('Show products');
    await input.press('Enter');

    await expect(
      page.locator('[data-testid^="product-card-"]').first()
    ).toBeVisible({ timeout: 15000 });

    await page.locator('.add-to-cart-btn').first().click();

    // Open cart and checkout
    await page.getByTestId('cart-toggle').click();
    await page.getByRole('button', { name: /checkout/i }).click();

    // Should navigate to checkout URL
    await expect(page).toHaveURL(/checkout/);
  });
});
