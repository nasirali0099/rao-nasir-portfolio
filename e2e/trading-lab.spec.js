import { expect, test } from './fixtures.js';
import { tickMs } from '../assets/paper-market.js';

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') });
  await page.clock.pauseAt(new Date('2026-01-01T00:00:10Z'));
  await page.goto('/labs/trading-market-data/');
  await expect(page.getByLabel('Synthetic instrument')).toBeEnabled();
});

test('opens the simulator and shows the engineering disclosure', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'Trading & Market-Data Engineering Lab' })).toBeVisible();
  await expect(page.getByText('Engineering demonstration using synthetic/paper data. No live brokerage execution and no investment advice.')).toBeVisible();
  await page.getByRole('link', { name: 'Open the paper simulator' }).click();
  await expect(page).toHaveURL(/#paper-simulator$/);
  await expect(page.getByRole('heading', { name: 'Paper trading simulator' })).toBeInViewport();
});

test('updates the synthetic quote without making network requests', async ({ page }) => {
  const requests = [];
  page.on('request', request => requests.push(request.url()));
  const bid = page.locator('[data-paper-bid]');
  const initial = await bid.textContent();
  const initialSequence = Number(await page.locator('[data-paper-sequence]').textContent());
  await page.clock.runFor(tickMs * 3);
  await expect(bid).not.toHaveText(initial);
  expect(Number(await page.locator('[data-paper-sequence]').textContent())).toBeGreaterThan(initialSequence);
  expect(Number(await page.locator('[data-paper-ask]').textContent())).toBeGreaterThan(Number(await bid.textContent()));
  expect(requests).toEqual([]);
});

test('tracks a paper order from submission to position update', async ({ page }) => {
  await page.getByLabel('Quantity').fill('3');
  await page.getByRole('button', { name: 'Paper Buy' }).click();
  await expect(page.locator('[data-paper-status]')).toHaveText('Paper order P1 submitted.');
  await page.clock.runFor(tickMs * 3);
  await expect(page.locator('[data-paper-orders]')).toContainText(/Paper buy 3 · Filled/);
  await expect(page.locator('[data-paper-audit]')).toContainText('P1 ALP Accepted.');
  await expect(page.locator('[data-paper-position]')).toHaveText('3');
  await expect(page.locator('[data-paper-pnl]')).toHaveText(/^-?\d+\.\d\d$/);
  await page.getByLabel('Synthetic instrument').selectOption('BRV');
  await expect(page.locator('[data-paper-position]')).toHaveText('0');
});

test('rejects stale prices and supports cancellation and reconnection', async ({ page }) => {
  await page.getByRole('button', { name: 'Pause synthetic feed' }).click();
  await expect(page.locator('[data-paper-feed]')).toHaveText('Stale');
  await page.getByRole('button', { name: 'Paper Buy' }).click();
  await expect(page.locator('[data-paper-status]')).toHaveText('Wait for a fresh synthetic quote.');
  await page.getByRole('button', { name: 'Reconnect synthetic feed' }).click();
  await page.clock.runFor(tickMs);
  await expect(page.locator('[data-paper-feed]')).toHaveText('Connected');
  await page.getByRole('button', { name: 'Paper Sell' }).click();
  await page.getByRole('button', { name: 'Cancel paper order' }).click();
  await page.clock.runFor(tickMs * 3);
  await expect(page.locator('[data-paper-orders]')).toContainText('Cancelled');
  await expect(page.locator('[data-paper-position]')).toHaveText('0');
});

test('resets orders, positions, P&L, and the audit log', async ({ page }) => {
  await page.getByRole('button', { name: 'Paper Sell' }).click();
  await page.clock.runFor(tickMs * 3);
  await expect(page.locator('[data-paper-position]')).toHaveText('-1');
  await page.getByRole('button', { name: 'Reset simulation' }).click();
  await expect(page.locator('[data-paper-position]')).toHaveText('0');
  await expect(page.locator('[data-paper-pnl]')).toHaveText('0.00');
  await expect(page.locator('[data-paper-orders]')).toHaveText('No paper orders.');
  await expect(page.locator('[data-paper-audit]')).toHaveText('Tick 0 · Synthetic feed connected.');
});

test('operates the paper order form with the keyboard', async ({ page }) => {
  await page.getByLabel('Synthetic instrument').focus();
  await expect(page.getByLabel('Synthetic instrument')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Pause synthetic feed' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Reset simulation' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Quantity')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Paper Buy' })).toBeFocused();
  await page.keyboard.press('Enter');
  await page.clock.runFor(tickMs * 3);
  await expect(page.locator('[data-paper-position]')).toHaveText('1');
  await expect(page.locator('[data-paper-orders]')).toContainText('P1 · ALP');
});

test.describe('mobile simulator', () => {
  test.use({ viewport: { width: 320, height: 740 }, isMobile: true, hasTouch: true });

  test('fits a narrow viewport and keeps the disclosure and order form available', async ({ page }) => {
    await expect(page.getByText('Engineering demonstration using synthetic/paper data. No live brokerage execution and no investment advice.')).toBeInViewport();
    expect(await page.locator('html').evaluate(root => root.scrollWidth)).toBe(320);
    await page.getByRole('button', { name: 'Paper Buy' }).tap();
    await page.clock.runFor(tickMs * 3);
    await expect(page.locator('[data-paper-position]')).toHaveText('1');
  });
});
