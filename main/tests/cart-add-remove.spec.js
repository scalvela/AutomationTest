const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  // Block known ad networks BEFORE navigation (prevents load)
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
      url.includes('ads')
    ) {
      route.abort();
      console.log(`Blocked ad: ${url}`);
    } else {
      route.continue();
    }
  });

  await page.goto('https://automationexercise.com/', { waitUntil: 'domcontentloaded' });

  // Fallback: aggressively close any remaining popup/overlay/ad after load
  await page.waitForTimeout(1500); // brief wait for potential late ads

  const closeSelectors = [
    'button:has-text("×")',                  // the × symbol
    'button[aria-label*="close" i]',
    'button.close',
    '[data-dismiss="modal"]',
    '.close-icon, .ad-close, [class*="close-ad"]',
    'button:has-text("Close")',
    '[role="button"]:has-text("×")',
  ];

  for (const sel of closeSelectors) {
    try {
      const btn = page.locator(sel).first();
      if (await btn.isVisible({ timeout: 4000 })) {
        await btn.click({ force: true, timeout: 6000 });
        console.log(`Closed overlay using: ${sel}`);
        await page.waitForTimeout(400);
        break;
      }
    } catch {}
  }

  // Extra: click any backdrop/overlay to dismiss if close button missing
  try {
    await page.locator('.modal-backdrop, .overlay, [class*="backdrop"]').first().click({
      position: { x: 30, y: 30 }, // safe corner
      timeout: 5000,
      force: true
    });
  } catch {}
});

test.describe('Cart - Add & Remove', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('https://automationexercise.com/');
  });

  test('Add product to cart and verify', async ({ page }) => {
    await page.getByRole('link', { name: 'Products' }).click();

    // Hover first product and add to cart
    await page.locator('.product-image-wrapper').first().hover();
    await page.locator('.overlay-content .btn').first().click();

    // View cart from modal
    await page.getByRole('link', { name: 'View Cart' }).click();

    // Verify item is in cart
    await expect(page.locator('#cart_info_table tbody tr')).toHaveCount(1);
    await expect(page.locator('.cart_quantity')).toHaveText('1');
  });

  test('Remove product from cart', async ({ page }) => {
    // Add item first
    await page.getByRole('link', { name: 'Products' }).click();
    await page.locator('.product-image-wrapper').first().hover();
    await page.locator('.overlay-content .btn').first().click();
    await page.getByRole('link', { name: 'View Cart' }).click();

    // Remove
    await page.locator('.cart_delete a').click();

    await expect(page.getByText('Cart is empty!')).toBeVisible();
  });
});