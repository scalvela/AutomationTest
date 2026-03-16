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

test.describe('Registration Tests', () => {
  test('Register new user with Montréal address', async ({ page }) => {
    const timestamp = Date.now();
    const uniqueEmail = `shawn.mtl+${timestamp}@example.com`;

    await page.goto('https://automationexercise.com/');
    await page.getByRole('link', { name: 'Signup / Login' }).click();

    // Fill signup form
    await page.getByPlaceholder('Name').fill('Shawn Test');
    await page.getByPlaceholder('Email Address').nth(0).fill(uniqueEmail);
    await page.getByRole('button', { name: 'Signup' }).click();

    // Account creation details
    await page.getByLabel('Mr.').check();
    await page.getByPlaceholder('Password').fill('Test1234!');
    await page.locator('#days').selectOption('15');
    await page.locator('#months').selectOption('March');
    await page.locator('#years').selectOption('1990');

    await page.getByPlaceholder('First name').fill('Shawn');
    await page.getByPlaceholder('Last name').fill('Test');
    await page.getByPlaceholder('Company').fill('xAI');
    await page.getByPlaceholder('Address').fill('123 Rue Sainte-Catherine');
    await page.locator('#country').selectOption('Canada');
    await page.getByPlaceholder('State').fill('Quebec');
    await page.getByPlaceholder('City').fill('Montréal');
    await page.getByPlaceholder('Zipcode').fill('H3A 1B2');
    await page.getByPlaceholder('Mobile Number').fill('5145551234');

    await page.getByRole('button', { name: 'Create Account' }).click();

    await expect(page.getByText('Account Created!')).toBeVisible();
    await page.getByRole('link', { name: 'Continue' }).click();

    // Verify logged in
    await expect(page.getByText('Logged in as Shawn Test')).toBeVisible();

    // Optional cleanup: delete account
    // await page.getByRole('link', { name: 'Delete Account' }).click();
    // await expect(page.getByText('Account Deleted!')).toBeVisible();
  });
});