import { expect, test } from './fixtures.js';
import { tickMs } from '../assets/paper-market.js';

test('homepage navigation reaches the featured cases and a local CV', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Senior Full-Stack Developer');
  const cv = page.getByRole('link', { name: 'Download CV', exact: true }).filter({ visible: true }).first();
  const href = await cv.getAttribute('href');
  expect(href).toMatch(/^\/assets\/[^/]+\.pdf$/);
  expect((await page.request.head(href)).status()).toBe(200);
  expect(await page.locator('html').evaluate(root => root.scrollWidth <= root.clientWidth)).toBe(true);

  const menu = page.getByRole('button', { name: 'Toggle navigation' });
  if (page.viewportSize().width <= 1050) await menu.click();
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Case Studies' }).click();
  await expect(page).toHaveURL(/#projects$/);
  await page.getByRole('link', { name: 'CardEye Payment Gateway', exact: true }).click();
  await expect(page).toHaveURL(/\/work\/cardeye\/$/);
  await expect(page.getByRole('heading', { name: 'My verified contributions' })).toBeVisible();
  await page.getByRole('link', { name: 'RepairDesk', exact: true }).click();
  await expect(page).toHaveURL(/\/work\/repairdesk\/$/);
  await expect(page.getByRole('heading', { level: 1, name: 'RepairDesk' })).toBeVisible();
});

test('brief and guided inquiry use the contact fixture with validation', async ({ page }) => {
  await page.goto('/contact/');
  await page.getByText('Build a project brief', { exact: true }).click();
  const brief = page.locator('#project-brief');
  await brief.getByLabel('Project type').selectOption({ label: 'AI automation project' });
  await brief.getByLabel('Objective').fill('Route support tickets for human review.');
  await brief.getByLabel('Budget band').selectOption('To be discussed');
  await brief.getByRole('button', { name: 'Generate brief' }).click();
  await brief.getByRole('button', { name: 'Continue to Contact' }).click();
  await expect(page.getByLabel('What brings you here?')).toHaveValue('AI Integration & Automation');
  await expect(page.getByLabel('Automation workflow')).toHaveValue(/Route support tickets/);
  const submissions = [];
  page.on('request', request => {
    if (request.method() === 'POST' && new URL(request.url()).pathname === '/api/contact') submissions.push(request);
  });
  const name = page.getByLabel('Full name');
  await name.fill('A');
  await page.getByLabel('Email address').fill('fixture@example.test');
  await page.getByRole('button', { name: 'Send inquiry' }).click();
  await expect(name).toBeFocused();
  expect(await name.evaluate(input => !input.validity.valid || input.getAttribute('aria-invalid') === 'true')).toBe(true);
  expect(submissions).toHaveLength(0);
  await name.fill('Sample Visitor');
  await page.getByRole('button', { name: 'Send inquiry' }).click();
  await expect(page.getByText('Test fixture accepted the inquiry.')).toBeVisible();
  expect(submissions).toHaveLength(1);
});

test('AI workflow routes an example and the trading lab fills a paper order', async ({ page }) => {
  await page.goto('/services/ai-integration/#workflow-router');
  const router = page.getByRole('region', { name: 'AI Workflow Router' });
  await router.getByLabel('Workflow', { exact: true }).selectOption({ label: 'Payment-operations note' });
  await router.getByRole('button', { name: 'Use example' }).click();
  await router.getByRole('button', { name: 'Route sample' }).click();
  await expect(router.getByRole('status')).toContainText('Validation: Passed. Human review: Yes.');
  await expect(router.locator('[data-router-fields]')).toContainText('DEMO-TXN-42');

  await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') });
  await page.clock.pauseAt(new Date('2026-01-01T00:00:10Z'));
  await page.goto('/labs/trading-market-data/');
  await expect(page.getByText(/Engineering demonstration using synthetic\/paper data/)).toBeVisible();
  await page.getByRole('button', { name: 'Paper Buy' }).click();
  await page.clock.runFor(tickMs * 3);
  await expect(page.locator('[data-paper-orders]')).toContainText('Filled');
  await expect(page.locator('[data-paper-position]')).toHaveText('1');
});

test('quick links opens and closes with focus restored', async ({ page }) => {
  await page.goto('/');
  const launcher = page.locator('.site-footer').getByRole('button', { name: 'Quick links' });
  await launcher.click();
  const dialog = page.getByRole('dialog', { name: 'Portfolio quick links' });
  await expect(dialog.getByLabel('Filter destinations')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(launcher).toBeFocused();
});
