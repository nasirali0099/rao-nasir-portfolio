import { test as base, expect } from '@playwright/test';

export const test = base.extend({
  blockExternalNetwork: [async ({ context, baseURL }, use) => {
    await context.route('**/*', route => {
      if (new URL(route.request().url()).origin !== baseURL) return route.abort('blockedbyclient');
      // Allow test-specific mocks registered after this guard.
      return route.fallback();
    });
    await context.routeWebSocket('**/*', socket => socket.close());
    await use();
  }, { auto: true }],
});

export { expect };
