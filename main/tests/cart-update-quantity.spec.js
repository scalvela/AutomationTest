// tests/cart-update-quantity.spec.js

const { test, expect } = require('@playwright/test');

test.describe('Cart - Update Quantity by multiple adds', () => {
  test.beforeEach(async ({ page }) => {
    // Block ad domains to reduce interference
    await page.route('**/*', (route) => {
      const url = route.request().url().toLowerCase();
      if (
        url.includes('doubleclick.net') ||
        url.includes('googlesyndication.com') ||
        url.includes('adsbygoogle') ||
        url.includes('googleadservices') ||
        url.includes('arrow.com') ||
        url.includes('onsemi') ||
        url.includes('adserver') ||
        url.includes('ads') ||
        url.includes('pagead2')
      ) {
        route.abort();
      } else {
        route.continue();
      }
    });

    // Go directly to products page
    await page.goto('https://automationexercise.com/products', { waitUntil: 'domcontentloaded' });

    // Wait for page to stabilize
    await page.waitForLoadState('networkidle', { timeout: 20000 });

    // Aggressive ad/popup dismissal
    await page.waitForTimeout(1500);

    // Try to close any × or close buttons
    await page
      .locator('button:has-text("×"), button.close, [aria-label*="close" i], [data-dismiss*="modal"], .close-icon')
      .first()
      .click({ timeout: 8000, force: true })
      .catch(() => {});

    // Click any backdrop/overlay
    await page
      .locator('.modal-backdrop, .overlay, [class*="backdrop"], .ad-backdrop')
      .first()
      .click({ position: { x: 50, y: 50 }, timeout: 5000, force: true })
      .catch(() => {});
  });

  test('Increase product quantity to 3 by adding multiple times', async ({ page }) => {
    // Scroll down slightly to ensure first product is fully in view
    await page.evaluate(() => window.scrollBy(0, 400));

    // Target the first product card
    const productCard = page.locator('.product-image-wrapper').first();

    // Wait for the card to be visible
    await productCard.waitFor({ state: 'visible', timeout: 15000 });

    // Add the product 3 times — re-hover each time
    for (let i = 0; i < 3; i++) {
      // Hover to reveal the overlay
      await productCard.hover({ timeout: 10000 });

      // Wait for overlay to be visible
      const overlay = productCard.locator('.overlay-content');
      await overlay.waitFor({ state: 'visible', timeout: 15000 });

      // Locate the Add to cart button inside the overlay
      const addToCartBtn = overlay
        .locator('button.btn-default.add-to-cart, button:has-text("Add to cart")')
        .first();

      // Ensure button is ready
      await addToCartBtn.waitFor({ state: 'visible', timeout: 10000 });

      // Click it (force if needed due to potential layout issues)
      await addToCartBtn.click({ timeout: 15000, force: true });

      // Wait for and handle the "Added!" success modal
      const continueShoppingBtn = page.getByRole('button', { name: /continue shopping/i });
      await continueShoppingBtn.waitFor({ state: 'visible', timeout: 12000 });
      await continueShoppingBtn.click({ timeout: 8000 });

      // Small pause between adds to avoid race conditions
      await page.waitForTimeout(1000);
    }

    // Go to cart
    await page.getByRole('link', { name: /View Cart/i }).click({ timeout: 10000 });

    // Wait for cart table to load
    await page.locator('#cart_info_table').waitFor({ state: 'visible', timeout: 20000 });

    // Verify the quantity is now 3
    await expect(page.locator('.cart_quantity')).toHaveText('3', { timeout: 10000 });
  });
});