import { expect, test } from './fixtures.js';

async function mockTags(page) {
  const loaded = [];
  await page.route(url => url.hostname === 'www.googletagmanager.com' && url.pathname === '/gtag/js', route => {
    loaded.push('GA4');
    return route.fulfill({ contentType: 'text/javascript', body: '' });
  });
  await page.route('**/_vercel/**/script.js', route => {
    loaded.push(new URL(route.request().url()).pathname);
    return route.fulfill({ contentType: 'text/javascript', body: '' });
  });
  return loaded;
}

async function allow(page) {
  await page.getByRole('button', { name: 'Analytics preferences' }).click();
  await page.getByRole('button', { name: 'Allow optional analytics' }).click();
}

async function events(page) {
  return page.evaluate(() => ({
    ga4: (globalThis.dataLayer ?? []).filter(entry => entry[0] === 'event').map(entry => Array.from(entry).slice(1)),
    vercel: (globalThis.vaq ?? []).filter(([action]) => action === 'event').map(([, payload]) => payload),
  }));
}

const expected = names => ({
  ga4: names.map(name => [name]),
  vercel: names.map(name => ({ name })),
});

test('optional tags and events respect consent and withdrawal', async ({ page }) => {
  const loaded = await mockTags(page);
  await page.goto('/');
  await page.getByRole('link', { name: 'View Case Studies', exact: true }).filter({ visible: true }).click();
  await expect.poll(() => events(page)).toEqual(expected([]));
  expect(loaded).toEqual([]);

  await allow(page);
  await expect.poll(() => loaded.length).toBe(3);
  await expect.poll(() => events(page)).toEqual(expected([]));
  await page.getByRole('link', { name: 'View Case Studies', exact: true }).filter({ visible: true }).click();
  await expect.poll(() => events(page)).toEqual(expected(['hero_case_studies_click']));

  await page.getByRole('button', { name: 'Analytics preferences' }).click();
  await Promise.all([page.waitForEvent('load'), page.getByRole('button', { name: 'Decline optional analytics' }).click()]);
  await page.getByRole('link', { name: 'View Case Studies', exact: true }).filter({ visible: true }).click();
  await expect.poll(() => events(page)).toEqual(expected([]));
  expect(loaded).toHaveLength(3);
});

test('consented link and page events cover the CV, profiles, cases and labs', async ({ page }) => {
  await mockTags(page);
  await page.goto('/');
  await allow(page);
  // Keep the page in place so the mock transport queues can be inspected.
  for (const name of ['Download CV', 'LinkedIn', 'GitHub']) {
    const link = page.getByRole('link', { name, exact: true }).filter({ visible: true }).first();
    await link.evaluate(node => node.addEventListener('click', event => event.preventDefault()));
    await link.click();
  }
  await expect.poll(() => events(page)).toEqual(expected(['cv_download', 'linkedin_click', 'github_click']));

  for (const [path, names] of [
    ['/work/', []], ['/work/airline-booking-system/', []], ['/work/cardeye/', ['case_study_view']],
    ['/services/ai-integration/#workflow-router', ['ai_lab_open']],
    ['/labs/trading-market-data/', ['trading_lab_open']],
  ]) {
    await page.goto(path);
    await expect(page.getByRole('button', { name: 'Analytics preferences' })).toBeVisible();
    expect(await events(page)).toEqual(expected(names));
  }
});

test('contact and brief events carry names only and exclude failed submissions and URL parameters', async ({ page }) => {
  await mockTags(page);
  let submissions = 0;
  await page.route('**/api/contact', route => {
    submissions++;
    return route.fulfill({
      status: submissions === 1 ? 503 : 200,
      json: { message: submissions === 1 ? 'Fixture delivery failed.' : 'Fixture delivery accepted.' },
    });
  });
  await page.goto('/contact/?service=AI%20Integration%20%26%20Automation&private=sample#contact');
  await allow(page);
  expect(await events(page)).toEqual(expected([]));
  const urls = await page.evaluate(() => ({
    ga4: globalThis.dataLayer.find(entry => entry[0] === 'config')[2].page_location,
    vercel: globalThis.vaq.find(entry => entry[0] === 'beforeSend')[1]({ url: globalThis.location.href }).url,
    speed: globalThis.siq.find(entry => entry[0] === 'beforeSend')[1]({ url: globalThis.location.href }).url,
  }));
  expect(new Set(Object.values(urls))).toEqual(new Set([new URL('/contact/', page.url()).href]));

  const brief = page.locator('#project-brief');
  await brief.getByText('Build a project brief', { exact: true }).click();
  await brief.getByLabel('Project type').selectOption({ label: 'AI automation project' });
  await brief.getByLabel('Objective').fill('A private example description for this test.');
  await brief.getByLabel('Budget band').selectOption('To be discussed');
  await brief.getByRole('button', { name: 'Generate brief' }).click();
  await brief.getByRole('button', { name: 'Generate brief' }).click();
  await brief.getByRole('button', { name: 'Continue to Contact' }).click();
  await expect.poll(() => events(page)).toEqual(expected(['project_brief_complete']));
  await page.getByLabel('Full name').fill('Sample Visitor');
  await page.getByLabel('Email address').fill('visitor@example.test');
  await page.getByRole('button', { name: 'Send inquiry' }).click();
  await expect(page.getByText('Fixture delivery failed.')).toBeVisible();
  expect(await events(page)).toEqual(expected(['project_brief_complete', 'contact_start']));
  await page.getByRole('button', { name: 'Send inquiry' }).click();
  await expect(page.getByText('Fixture delivery accepted.')).toBeVisible();
  await expect.poll(() => events(page)).toEqual(expected(['project_brief_complete', 'contact_start', 'contact_submit_success']));
});

test('assistant analytics use consented event names without question or draft content', async ({ page }) => {
  await mockTags(page);
  await page.goto('/services/');
  const open = page.getByRole('button', { name: "Open Rao's AI Assistant" });
  const chat = page.getByRole('dialog', { name: "Rao's AI Assistant" });
  await open.click();
  expect(await events(page)).toEqual(expected([]));
  await chat.getByRole('button', { name: 'Close' }).click();
  await allow(page);
  await open.click();
  await chat.getByRole('button', { name: 'Pricing & Freelance' }).click();
  await chat.getByRole('button', { name: 'What is Rao’s hourly rate?' }).click();
  await expect.poll(() => events(page)).toEqual(expected(['assistant_open', 'assistant_category_select', 'assistant_question_select']));
});
