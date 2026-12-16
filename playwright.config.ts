import { defineConfig, devices } from '@playwright/test';

// `npm run test:demo-fail` runs ONLY the intentionally failing demo tests,
// which are used to showcase the AI failure triage.
const demoMode = !!process.env.DEMO_FAIL;

export default defineConfig({
  testDir: './tests',
  testMatch: demoMode ? '**/demo/**/*.spec.ts' : '**/*.spec.ts',
  testIgnore: demoMode ? [] : ['**/demo/**'],
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  timeout: 30_000,
  expect: { timeout: 7_000 },
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['json', { outputFile: 'reports/results.json' }],
  ],
  use: {
    baseURL: 'https://www.saucedemo.com',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
