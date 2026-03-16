const { test, expect } = require('@playwright/test');

test.describe('Checkout - Happy Path', () => {
  // IMPORTANT: Replace with your own registered credentials
  const TEST_EMAIL = 'your-real-registered-email@example.com';
  const TEST_PASSWORD = 'Test1234!';

  test.beforeEach(async ({ page }) => {
    await page.goto('https://automationexercise.com/');
  });

  test('Complete checkout flow (happy path)', async ({ page }) => {
    // Login
    await page.getByRole('link', { name: 'Signup / Login' }).click();
    await page.locator('input[data-qa="login-email"]').fill(TEST_EMAIL);
    await page.locator('input[data-qa="login-password"]').fill(TEST_PASSWORD);
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page.getByText('Logged in as')).toBeVisible();

    // Add product
    await page.getByRole('link', { name: 'Products' }).click();
    await page.locator('.product-image-wrapper').first().hover();
    await page.locator('.overlay-content .btn').first().click();
    await page.getByRole('link', { name: 'View Cart' }).click();

    // Proceed
    await page.getByRole('link', { name: 'Proceed To Checkout' }).click();

    await expect(page.getByRole('heading', { name: 'Address Details' })).toBeVisible();

    await page.locator('#ordermsg').fill('Please deliver before 5 PM');

    await page.getByRole('link', { name: 'Place Order' }).click();

    // Payment (dummy values)
    await page.locator('[data-qa="name-on-card"]').fill('Shawn Test');
    await page.locator('[data-qa="card-number"]').fill('4111111111111111');
    await page.locator('[data-qa="cvc"]').fill('123');
    await page.locator('[data-qa="expiry-month"]').fill('12');
    await page.locator('[data-qa="expiry-year"]').fill('2028');

    await page.getByRole('button', { name: 'Pay and Confirm Order' }).click();

    // Success message
    await expect(
      page.getByText('Congratulations! Your order has been confirmed!')
    ).toBeVisible();
  });
});