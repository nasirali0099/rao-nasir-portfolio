import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { expect, test } from './fixtures.js';

async function capture(page, target, name, info) {
  await page.evaluate(() => globalThis.document.fonts.ready.then(() => true));
  const image = await target.screenshot({
    animations: 'disabled',
    scale: 'css',
    style: '.site-header, .floating-actions { visibility: hidden !important; }',
    mask: [target.locator([
      '[data-github]:visible', 'time:visible', 'canvas:visible', '[data-paper-bid]:visible',
      '[data-paper-ask]:visible', '[data-paper-sequence]:visible', '[data-paper-timestamp]:visible',
      '[data-paper-position]:visible', '[data-paper-pnl]:visible', '[data-paper-audit]:visible',
    ].join(', '))],
    maskColor: '#465369',
  });
  const directory = join(info.project.outputDir, 'visual');
  await mkdir(directory, { recursive: true });
  await writeFile(join(directory, name + '.png'), image);
  await info.attach(name, { body: image, contentType: 'image/png' });
}

test.use({ reducedMotion: 'reduce', colorScheme: 'dark' });

test('homepage keeps the role and both primary actions above the desktop fold', async ({ page }, info) => {
  await page.goto('/');
  const hero = page.locator('#home');
  const title = await hero.getByRole('heading', { level: 1 }).boundingBox();
  const actions = await hero.locator('.hero-actions').boundingBox();
  const portrait = await hero.locator('.hero-profile').boundingBox();
  expect(actions.y).toBeGreaterThan(title.y + title.height);
  expect(actions.y + actions.height).toBeLessThan(900);
  expect(portrait.x).toBeGreaterThan(title.x + title.width);
  await capture(page, hero, 'homepage-hero', info);
});

test('guided full-time form keeps actionable inputs inside the mobile viewport', async ({ page }, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/contact/');
  await page.getByLabel('What brings you here?').selectOption({ label: 'Hiring for a full-time role' });
  const form = page.locator('form[data-contact-form]');
  await expect(form.getByLabel('Estimated budget', { exact: false })).toBeHidden();
  const layout = await form.boundingBox();
  const send = await form.getByRole('button', { name: 'Send inquiry' }).boundingBox();
  expect(layout.x).toBeGreaterThanOrEqual(0);
  expect(layout.x + layout.width).toBeLessThanOrEqual(390);
  expect(send.height).toBeGreaterThanOrEqual(44);
  expect(send.x + send.width).toBeLessThanOrEqual(layout.x + layout.width);
  await capture(page, form, 'guided-inquiry-mobile', info);
});

test('business solution cards and actions align within each responsive row', async ({ page }) => {
  await page.goto('/services/');
  await page.evaluate(() => globalThis.document.fonts.ready.then(() => true));
  const cards = page.locator('#business-problems .solution-card:visible');
  const positions = () => cards.evaluateAll(elements => elements.map(card => ({
    top: card.getBoundingClientRect().top,
    bottom: card.getBoundingClientRect().bottom,
    explore: card.querySelector('summary').getBoundingClientRect().top,
    inquire: card.querySelector('.solution-inquiry').getBoundingClientRect().top,
  })));

  for (const [width, columns] of [[1280, 3], [820, 2], [390, 1]]) {
    await page.setViewportSize({ width, height: 900 });
    const layout = await positions();
    expect(layout.length).toBeGreaterThan(columns);
    for (let index = 0; index < layout.length; index += columns) {
      const row = layout.slice(index, index + columns);
      for (const card of row) expect(card).toEqual(row[0]);
      if (index > 0) expect(row[0].top).toBeGreaterThan(layout[index - 1].bottom);
    }
  }

  await page.setViewportSize({ width: 1280, height: 900 });
  const summary = cards.nth(3).locator('summary');
  const closed = await positions();
  await summary.click();
  await expect(cards.nth(3).locator('details')).toHaveAttribute('open', '');
  const expanded = await positions();
  expect(expanded[3].bottom - expanded[3].top).toBeGreaterThan(closed[3].bottom - closed[3].top);
  for (const card of expanded.slice(4, 6)) {
    expect(card.bottom).toBe(expanded[3].bottom);
    expect(card.inquire).toBe(expanded[3].inquire);
  }
  await summary.click();
  await expect(cards.nth(3).locator('details')).not.toHaveAttribute('open');
});

test('trading controls stack on mobile without horizontal overflow', async ({ page }, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/labs/trading-market-data/');
  await page.getByRole('button', { name: 'Pause synthetic feed' }).click();
  const simulator = page.getByRole('region', { name: 'Paper trading simulator' });
  const market = await simulator.locator('.paper-market').boundingBox();
  const order = await simulator.locator('.paper-order').boundingBox();
  expect(order.y).toBeGreaterThanOrEqual(market.y + market.height);
  expect(await page.locator('html').evaluate(root => root.scrollWidth <= root.clientWidth)).toBe(true);
  await capture(page, simulator, 'paper-trading-mobile', info);
});
