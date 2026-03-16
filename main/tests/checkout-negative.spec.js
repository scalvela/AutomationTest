const { test, expect } = require('@playwright/test');

test.describe('Checkout - Negative Scenarios', () => {
  // IMPORTANT: Replace with your own registered credentials
  const TEST_EMAIL = 'your-real-registered-email@example.com';
  const TEST_PASSWORD = 'Test1234!';

  test.beforeEach(async ({ page }) => {
    await page.goto('https://automationexercise.com/');
  });

  test('Checkout fails when required payment fields are missing', async ({ page }) => {
    // Login
    await page.getByRole('link', { name: 'Signup / Login' }).click();
    await page.locator('input[data-qa="login-email"]').fill(TEST_EMAIL);
    await page.locator('input[data-qa="login-password"]').fill(TEST_PASSWORD);
    await page.getByRole('button', { name: 'Login' }).click();

    // Add product
    await page.getByRole('link', { name: 'Products' }).click();
    await page.locator('.product-image-wrapper').first().hover();
    await page.locator('.overlay-content .btn').first().click();
    await page.getByRole('link', { name: 'View Cart' }).click();

    await page.getByRole('link', { name: 'Proceed To Checkout' }).click();

    await page.locator('#ordermsg').fill('Test');

    await page.getByRole('link', { name: 'Place Order' }).click();

    // Leave name empty → should prevent submission or show error
    await page.locator('[data-qa="name-on-card"]').fill('');
    await page.getByRole('button', { name: 'Pay and Confirm Order' }).click();

    // Expect visible error (site-dependent – adjust selector if needed)
    await expect(page.locator('.alert-danger, .error-message, [data-qa*="error"]')).toBeVisible({
      timeout: 10000
    });
  });
});