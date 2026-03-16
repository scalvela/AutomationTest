// tests/fixtures/auth.js (export for reuse)
const { test: base } = require('@playwright/test');

exports.test = base.extend({
  loggedInPage: async ({ page }, use) => {
    await page.goto('/login');
    await page.fill('input[data-qa="login-email"]', 'shawn.test@example.com'); // Use your registered email
    await page.fill('input[data-qa="login-password"]', 'Test1234!');
    await page.click('button[data-qa="login-button"]');
    await expect(page.getByText('Logged in as')).toBeVisible();
    await use(page);
  },
});