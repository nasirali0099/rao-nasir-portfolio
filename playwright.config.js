import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  forbidOnly: Boolean(process.env.CI),
  workers: process.env.CI ? 2 : undefined,
  use: {
    baseURL: 'http://127.0.0.1:4187',
    serviceWorkers: 'block',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium', channel: process.env.PLAYWRIGHT_CHANNEL || undefined, viewport: { width: 1280, height: 900 } } },
    { name: 'firefox', testMatch: ['**/smoke.spec.js', '**/assistant.spec.js'], use: { browserName: 'firefox', viewport: { width: 1280, height: 900 } } },
    { name: 'webkit', testMatch: ['**/smoke.spec.js', '**/assistant.spec.js'], use: { browserName: 'webkit', viewport: { width: 1280, height: 900 } } },
    { name: 'mobile-chromium', testMatch: ['**/smoke.spec.js', '**/accessibility.spec.js', '**/assistant.spec.js'], use: { browserName: 'chromium', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
    { name: 'mobile-webkit', testMatch: ['**/smoke.spec.js', '**/assistant.spec.js'], use: { browserName: 'webkit', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
  ],
  webServer: {
    command: 'node scripts/ui-fixture-server.js',
    url: 'http://127.0.0.1:4187/labs/trading-market-data/',
    env: { PORT: '4187' },
    reuseExistingServer: false,
    gracefulShutdown: { signal: 'SIGTERM', timeout: 5000 },
  },
});
