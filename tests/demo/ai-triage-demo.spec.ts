import { test, expect } from '@playwright/test';

// These tests FAIL on purpose. Run with `npm run test:demo-fail`, then
// `npm run ai:analyze` to see the AI triage classify each failure.

test('demo: wrong expected page title', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Swag Labs Store', { timeout: 3000 });
});

test('demo: outdated locator', async ({ page }) => {
  await page.goto('/');
  await page.locator('#login-btn-old').click({ timeout: 3000 });
});

test('demo: unexpected API status', async ({ request }) => {
  const res = await request.get('https://restful-booker.herokuapp.com/booking/999999999');
  expect(res.status()).toBe(200);
});
