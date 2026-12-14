import { expect, test } from './fixtures.js';

test('guides role inquiries and sends only when the Send button is activated', async ({ page }) => {
  const submissions = [];
  await page.route('**/api/contact', async route => {
    submissions.push(route.request().postDataJSON());
    await route.fulfill({ json: { message: 'Test inquiry received.' } });
  });
  await page.goto('/contact/');
  await expect(page.getByLabel('What brings you here?')).toBeVisible();
  await expect(page.getByLabel('Full name')).toBeHidden();
  const guide = page.getByLabel('What brings you here?');
  await expect(guide.locator('option')).toHaveText(['Choose an inquiry type',
    'Hiring for a full-time role', 'Contract engineering', 'Freelance project', 'Payment / FinTech project',
    'Laravel modernization', 'API/integration project', 'AI automation project', 'Other']);
  await guide.selectOption({ label: 'Hiring for a full-time role' });
  await expect(page.getByLabel('Estimated budget', { exact: false })).toBeHidden();
  await page.getByLabel('Full name').fill('Demo Recruiter');
  await page.getByLabel('Email address').fill('recruiter@example.test');
  await page.getByLabel('Role details').fill('A Laravel role building payment services with time-zone overlap.');
  await page.getByLabel('Full name').press('Enter');
  expect(submissions).toHaveLength(0);
  await page.getByRole('button', { name: 'Send inquiry' }).click();
  await expect(page.getByText('Test inquiry received.')).toBeVisible();
  expect(submissions).toHaveLength(1);
  expect(submissions[0]).toMatchObject({ type: 'Full-time role', email: 'recruiter@example.test' });
  expect(submissions[0]).not.toHaveProperty('budget');
});

test('preserves edits made while an inquiry is being sent', async ({ page }) => {
  const delivery = Promise.withResolvers();
  await page.route('**/api/contact', async route => {
    await delivery.promise;
    await route.fulfill({ json: { message: 'Test inquiry received.' } });
  });
  await page.goto('/contact/');
  await page.getByLabel('What brings you here?').selectOption({ label: 'Hiring for a full-time role' });
  await page.getByLabel('Full name').fill('Demo Recruiter');
  await page.getByLabel('Email address').fill('recruiter@example.test');
  const details = page.getByLabel('Role details');
  await details.fill('We have an open Laravel role on the payment services team.');
  await page.getByRole('button', { name: 'Send inquiry' }).click();
  await expect(page.getByText('Sending your inquiry…')).toBeVisible();
  const edited = 'We have a second Laravel role with a different schedule.';
  await details.fill(edited);
  delivery.resolve();
  await expect(page.getByText(/Test inquiry received/)).toBeVisible();
  await expect(details).toHaveValue(edited);
  await expect(page.getByText(/Your latest edits are still here as a draft/)).toBeVisible();
});

test('generates and copies a local brief, then appends it to an unsent inquiry', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/contact/');
  await page.getByLabel('What brings you here?').selectOption({ label: 'Payment / FinTech project' });
  await page.getByLabel('Payment workflow').fill('Please preserve this existing inquiry note.');
  await page.getByText('Build a project brief', { exact: true }).click();
  const builder = page.locator('#project-brief');
  await builder.getByLabel('Project type').selectOption({ label: 'Payment / FinTech project' });
  await builder.getByLabel('Current stack').fill('Laravel and Vue.js');
  await builder.getByLabel('Objective').fill('Add payment reconciliation');
  await builder.getByLabel('Integrations', { exact: true }).fill('Stripe');
  await builder.getByLabel('Expected timeline').fill('Six weeks');
  await builder.getByLabel('Budget band').selectOption('Under $2,500');
  await builder.getByLabel('Notes').fill('Start with a sandbox.');
  const requests = [];
  page.on('request', request => requests.push(request.url()));
  await builder.getByRole('button', { name: 'Generate brief' }).click();
  const brief = await builder.getByLabel('Plain-text brief').inputValue();
  expect(brief).toContain('Budget band: Under $2,500');
  expect(brief).toContain('Notes: Start with a sandbox.');
  await builder.getByRole('button', { name: 'Copy Brief' }).click();
  await expect(builder.getByText('Brief copied.')).toBeVisible();
  expect(await page.evaluate(() => globalThis.navigator.clipboard.readText())).toBe(brief);
  await builder.getByRole('button', { name: 'Continue to Contact' }).click();
  await expect(page.getByLabel('Payment workflow')).toBeFocused();
  await expect(page.getByLabel('Payment workflow')).toHaveValue('Please preserve this existing inquiry note.\n\n' + brief);
  await expect(page.getByLabel('Estimated budget', { exact: false })).toHaveValue('Under $2,500');
  expect(requests).toEqual([]);
});

test('preserves a preselected service and the standard form option', async ({ page }) => {
  await page.goto('/contact/?service=Laravel%20Application%20Development#contact');
  await expect(page.locator('#lead-type')).toHaveValue('Laravel Application Development');
  await expect(page.locator('#lead-type')).toBeVisible();
  await page.getByRole('button', { name: 'Use guided inquiry' }).click();
  await expect(page.getByLabel('What brings you here?')).toBeFocused();
  await page.getByRole('button', { name: 'Use the standard form' }).click();
  await expect(page.locator('#lead-type')).toHaveValue('Laravel Application Development');
});

test('recommends only the evidence for the selected topic', async ({ page }) => {
  await page.goto('/work/#relevant-work');
  const panel = page.getByRole('region', { name: 'Find relevant work' });
  const topic = panel.getByLabel('Topic');
  const expected = {
    payments: ['/work/cardeye/', '/services/payment-gateway-integration/'],
    'full-stack': ['/work/repairdesk/', '/services/laravel-development/'],
    api: ['/services/#integrations', '/services/api-integration/'],
    ai: ['/services/ai-integration/'],
    trading: ['/labs/trading-market-data/'],
  };
  for (const [id, links] of Object.entries(expected)) {
    await topic.selectOption(id);
    await expect(panel.getByRole('link')).toHaveCount(links.length);
    for (const [index, href] of links.entries()) await expect(panel.getByRole('link').nth(index)).toHaveAttribute('href', href);
  }
});

test('quick links support keyboard opening, focus trapping, filtering and dismissal', async ({ page }) => {
  await page.goto('/');
  const launcher = page.getByRole('navigation', { name: 'Main navigation' }).getByRole('button', { name: 'Quick links' });
  await launcher.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Portfolio quick links' });
  const search = dialog.getByLabel('Filter destinations');
  await expect(search).toBeFocused();
  await expect(dialog.getByRole('link')).toHaveCount(9);
  await page.keyboard.press('Shift+Tab');
  await expect(dialog.getByRole('button', { name: 'Close' })).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(dialog.getByRole('link', { name: 'LinkedIn' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(dialog.getByRole('button', { name: 'Close' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(launcher).toBeFocused();
  await page.keyboard.press('Alt+Shift+k');
  await expect(search).toBeFocused();
  await search.fill('trading');
  await expect(dialog.getByRole('link')).toHaveCount(1);
  await search.press('Enter');
  await expect(page).toHaveURL(/\/labs\/trading-market-data\/$/);
});

test('quick links return focus to the mobile menu launcher', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Toggle navigation' }).click();
  const launcher = page.getByRole('navigation', { name: 'Main navigation' }).getByRole('button', { name: 'Quick links' });
  await launcher.click();
  await page.getByRole('dialog').getByRole('button', { name: 'Close' }).click();
  await expect(launcher).toBeFocused();
});
