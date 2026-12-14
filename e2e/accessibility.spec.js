import AxeBuilder from '@axe-core/playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { expect, test } from './fixtures.js';

async function audit(page, info) {
  const result = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  const report = JSON.stringify(result.violations, null, 2);
  const directory = join(info.project.outputDir, 'axe', info.project.name);
  await mkdir(directory, { recursive: true });
  await writeFile(join(directory, info.title.replaceAll(/[^a-z0-9]+/gi, '-') + '.json'), report);
  await info.attach('axe-results', { body: report, contentType: 'application/json' });
  const blocking = result.violations.filter(({ impact }) => ['serious', 'critical'].includes(impact));
  expect(blocking.map(({ id, impact, nodes }) => ({
    id, impact, nodes: nodes.map(({ target, failureSummary }) => ({ target, failureSummary })),
  }))).toEqual([]);
}

for (const [name, path] of [
  ['home', '/'], ['services', '/services/'], ['case-study archive', '/work/'],
  ['CardEye', '/work/cardeye/'], ['RepairDesk', '/work/repairdesk/'],
  ['contact', '/contact/'], ['AI workflow', '/services/ai-integration/'],
  ['Trading Lab', '/labs/trading-market-data/'],
  ['article', '/blog/secure-webhooks-in-laravel/'],
]) {
  test(`axe checks ${name}`, async ({ page }, info) => {
    await page.goto(path);
    if (name === 'contact') await expect(page.getByLabel('What brings you here?')).toBeVisible();
    if (name === 'AI workflow') await expect(page.getByLabel('Sample text')).toBeEnabled();
    if (name === 'Trading Lab') await expect(page.getByLabel('Synthetic instrument')).toBeEnabled();
    await audit(page, info);
  });
}

test('axe checks the expanded inquiry and generated brief', async ({ page }, info) => {
  await page.goto('/contact/');
  await page.getByLabel('What brings you here?').selectOption({ label: 'Hiring for a full-time role' });
  const builder = page.locator('#project-brief');
  await builder.getByText('Build a project brief').click();
  await builder.getByLabel('Project type').selectOption({ label: 'Payment / FinTech project' });
  await builder.getByLabel('Objective').fill('Improve checkout and reconciliation.');
  await builder.getByRole('button', { name: 'Generate brief' }).click();
  await expect(builder.getByLabel('Plain-text brief')).toBeVisible();
  await audit(page, info);
});

test('axe checks the open command palette', async ({ page }, info) => {
  await page.goto('/');
  await page.locator('.site-footer').getByRole('button', { name: 'Quick links' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await audit(page, info);
});
