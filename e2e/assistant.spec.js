import AxeBuilder from '@axe-core/playwright';
import { expect, test } from './fixtures.js';

const name = "Rao's AI Assistant";
const file = /\/(?:portfolio-assistant\.(?:js|css)|assistant-(?:knowledge\.json|(?:search|copy|leads)\.js)|portfolio-fuse\.js)$/;
const dialog = page => page.getByRole('dialog', { name });
const launcher = page => page.getByRole('button', { name: `Open ${name}` });

const startClosed = page => page.addInitScript(() => {
  globalThis.sessionStorage.setItem('portfolio-assistant-dismissed', '1');
});

test('opens on the homepage without taking focus and remembers dismissal', async ({ page, browserName }) => {
  await page.goto('/');
  const chat = dialog(page);
  await expect(chat).toBeVisible();
  await expect(chat).toBeInViewport({ ratio: 1 });
  await expect(chat.locator(':focus')).toHaveCount(0);
  expect(await chat.evaluate(element => element.matches(':modal'))).toBe(false);
  await expect(page.locator('html')).not.toHaveCSS('overflow-y', 'hidden');
  await page.keyboard.press(browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  const question = chat.getByRole('textbox', { name: 'Your question' });
  await question.focus();
  await question.press('Escape');
  await expect(chat).toBeHidden();
  await expect(launcher(page)).toBeFocused();
  expect(await page.evaluate(() => globalThis.sessionStorage.getItem('portfolio-assistant-dismissed'))).toBe('1');
  await page.reload();
  await expect(launcher(page)).toBeVisible();
  await launcher(page).click();
  await expect(chat.getByRole('heading')).toBeFocused();
  expect(await chat.evaluate(element => element.matches(':modal'))).toBe(true);
});

test('leaves the footer accessible when the visitor scrolls past an unused chat', async ({ page }) => {
  await page.goto('/');
  const chat = dialog(page);
  await expect(chat).toBeVisible();
  const footerLink = page.getByRole('contentinfo').getByRole('link', { name: 'LinkedIn' });
  await footerLink.scrollIntoViewIfNeeded();
  await expect(chat).toBeHidden();
  expect(await page.evaluate(() => globalThis.sessionStorage.getItem('portfolio-assistant-dismissed'))).toBeNull();
  await expect(launcher(page)).not.toBeFocused();
});

test('opens lazily, responds locally, and offers real portfolio contact options', async ({ page }) => {
  await startClosed(page);
  const requests = [];
  page.on('request', request => requests.push(request));
  await page.goto('/');
  await expect(launcher(page)).toBeVisible();
  await expect(page.getByRole('link', { name: 'Chat with Rao Nasir on WhatsApp' })).toBeVisible();
  await expect(dialog(page)).toHaveCount(0);
  expect(requests.filter(request => file.test(request.url()))).toHaveLength(0);

  await launcher(page).click();
  const chat = dialog(page);
  await expect(chat.getByRole('heading')).toBeFocused();
  await expect(chat).toBeVisible();
  expect(requests.filter(request => file.test(request.url()))).toHaveLength(7);
  await chat.locator('.assistant-links > summary').click();
  const quickLinks = chat.getByRole('navigation', { name: 'Contact and portfolio links' });
  const links = [
    ['Hire Me', /\/contact\/$/],
    ['View Projects', /\/work\/$/],
    ['Download CV', /\.pdf$/],
    ['WhatsApp', /^https:\/\/wa\.me\//],
    ['Email', /^mailto:/],
    ['Book a Meeting', /^https:\/\/calendly\.com\//],
    ['LinkedIn', /^https:\/\/www\.linkedin\.com\//],
  ];
  for (const [label, href] of links) await expect(quickLinks.getByRole('link', { name: label, exact: true })).toHaveAttribute('href', href);
  await expect(quickLinks.getByRole('link', { name: 'Download CV' })).toHaveAttribute('download', '');

  const field = chat.getByRole('textbox', { name: 'Your question' });
  await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') });
  await page.clock.pauseAt(new Date('2026-01-01T00:00:01Z'));
  await field.fill('What did Rao build at RepairDesk?');
  await field.press('Enter');
  await expect(chat.getByRole('status')).toContainText('Preparing a reply');
  await page.clock.fastForward(400);
  await expect(chat.getByRole('log')).toContainText('Designed and optimized MySQL schemas', { ignoreCase: true });
  await expect(chat.getByRole('link', { name: 'Read case study · RepairDesk' })).toHaveAttribute('href', /\/work\/repairdesk\/$/);
  await chat.getByText('Explore topics', { exact: true }).first().click();
  await chat.getByRole('button', { name: 'AI & Automation', exact: true }).click();
  await chat.getByRole('button', { name: 'Can Rao develop an AI chatbot?' }).click();
  await page.clock.fastForward(400);
  await expect(chat.getByRole('log')).toContainText('deterministic fallback');

  const payload = '<img src=x onerror=alert(1)> what is the weather in Tokyo?';
  await field.fill(payload);
  await field.press('Enter');
  await page.clock.fastForward(400);
  await expect(chat.getByRole('log')).toContainText(payload);
  await expect(chat.getByRole('log').locator('img')).toHaveCount(0);
  await expect(chat.getByRole('log')).toContainText('couldn’t find a verified answer');
  await expect(chat.getByRole('log').getByRole('link', { name: 'Email' })).toHaveAttribute('href', /^mailto:/);

  await page.keyboard.press('Escape');
  await expect(launcher(page)).toBeFocused();
  await page.reload();
  await launcher(page).click();
  await expect(chat.getByRole('log')).toContainText(payload);
  await chat.getByRole('button', { name: 'Clear chat' }).click();
  await expect(chat.locator('.assistant-log')).toBeEmpty();
  await expect(chat.getByRole('status')).toHaveText('Chat cleared.');
  expect(await page.evaluate(() => globalThis.localStorage.getItem('portfolio-assistant-v1'))).toBeNull();
  expect(requests.filter(request => request.method() !== 'GET' || request.url().includes('weather'))).toHaveLength(0);
});

test('supports Urdu, keyboard focus, both themes, reduced motion and a 320px viewport', async ({ page, browserName }, info) => {
  // macOS WebKit uses Option+Tab to reach every interactive element.
  const tab = browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab';
  const mobile = info.project.name.startsWith('mobile');
  if (mobile) await page.setViewportSize({ width: 320, height: 568 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/work/cardeye/');
  const theme = page.getByRole('button', { name: /Use (?:light|dark) theme/ });
  if (await theme.getAttribute('aria-label') === 'Use light theme') await theme.click();
  await launcher(page).focus();
  await page.keyboard.press('Enter');

  const chat = dialog(page);
  await expect(chat).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(chat).toHaveCSS('animation-name', 'none');
  await expect(chat).toBeInViewport({ ratio: 1 });
  const overflow = await chat.evaluate(element => element.scrollWidth > element.clientWidth + 1);
  expect(overflow).toBe(false);
  await page.keyboard.press(tab);
  await expect(chat.getByRole('button', { name: 'Minimize' })).toBeFocused();
  await page.keyboard.press(tab);
  await expect(chat.getByRole('button', { name: 'Maximize' })).toBeFocused();
  await page.keyboard.press(tab);
  await expect(chat.getByRole('button', { name: 'Close' })).toBeFocused();
  await page.keyboard.press(tab);
  await expect(chat.getByRole('region', { name: 'Assistant topics and messages' })).toBeFocused();
  await page.keyboard.press(tab);
  if (mobile) await page.keyboard.press(tab);
  const language = chat.getByLabel('Language');
  await expect(language).toBeFocused();
  await language.selectOption('ur');
  await expect(chat).toHaveAttribute('dir', 'rtl');
  await expect(chat).toHaveAttribute('lang', 'ur');
  const field = chat.getByRole('textbox', { name: 'آپ کا سوال' });
  await field.fill('راؤ کو کتنا تجربہ ہے؟');
  await field.press('Enter');
  await expect(chat.getByRole('log')).toContainText('سات سال سے زیادہ');
  await expect(chat.getByRole('status')).toBeEmpty();
  await chat.locator('.assistant-links > summary').click();
  await chat.getByRole('navigation', { name: 'رابطے اور پورٹ فولیو کے لنکس' }).getByRole('link', { name: 'لنکڈ اِن' }).focus();
  await page.keyboard.press(tab);
  expect(await page.evaluate(() => globalThis.document.activeElement === globalThis.document.body || Boolean(globalThis.document.activeElement?.closest('#portfolio-assistant')))).toBe(true);
  await chat.getByRole('button', { name: 'بند کریں' }).click();
  await expect(launcher(page)).toBeFocused();
  await page.reload();
  await launcher(page).click();
  await expect(chat).toHaveAttribute('lang', 'ur');
  await expect(chat.getByRole('log')).toContainText('سات سال سے زیادہ');
  await chat.getByRole('button', { name: 'بند کریں' }).click();
  await theme.click();
  await launcher(page).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('offers a contact fallback after a loading failure and supports retry', async ({ page }) => {
  await startClosed(page);
  const css = '**/portfolio-assistant.css';
  await page.route(css, route => route.abort());
  await page.goto('/');
  await launcher(page).click();
  const status = page.locator('[data-assistant-launch-feedback]');
  await expect(status).toBeVisible();
  await expect(status.getByRole('link', { name: 'Contact Rao' })).toHaveAttribute('href', '/contact/');
  await page.unroute(css);
  await launcher(page).click();
  await expect(dialog(page)).toBeVisible();
  await expect(status).toBeHidden();
});

test('axe checks the assistant in light and dark mode', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'axe checks run on desktop and mobile Chromium');
  await startClosed(page);
  await page.goto('/');
  const theme = page.getByRole('button', { name: /Use (?:light|dark) theme/ });
  for (let index = 0; index < 2; index++) {
    await launcher(page).click();
    await expect(dialog(page)).toBeVisible();
    const result = await new AxeBuilder({ page })
      .include('#portfolio-assistant')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect(result.violations.filter(({ impact }) => ['serious', 'critical'].includes(impact)).map(({ id, nodes }) => ({
      id, nodes: nodes.map(({ target, failureSummary }) => ({ target, failureSummary })),
    }))).toEqual([]);
    await dialog(page).getByRole('button', { name: 'Close' }).click();
    await theme.click();
  }
});

test('browses eleven topics, expands questions, autocompletes and follows project context', async ({ page }) => {
  await startClosed(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await launcher(page).click();
  const chat = dialog(page);
  const categories = chat.locator('.assistant-categories');
  const listed = chat.locator('.assistant-prompts button');
  const names = ['Popular Questions', 'About Me', 'Professional Experience', 'Technical Skills', 'Recruiters & Jobs',
    'Development Services', 'AI & Automation', 'FinTech & Payments', 'Previous Projects', 'Pricing & Freelance', 'Contact & Hiring'];
  await expect(categories.getByRole('button')).toHaveCount(11);
  await chat.getByRole('button', { name: 'Explore Rao’s experience' }).click();
  await expect(listed).toHaveCount(4);
  await expect(listed.last()).toHaveText('What certifications has Rao earned?');
  for (const label of names) {
    const chip = categories.getByRole('button', { name: label, exact: true });
    await chip.click();
    await expect(chip).toHaveAttribute('aria-pressed', 'true');
    await expect(listed).toHaveCount(5);
  }

  await categories.getByRole('button', { name: 'Previous Projects' }).click();
  await chat.getByRole('button', { name: 'Show More Questions' }).click();
  await expect(listed).toHaveCount(17);
  const browse = chat.getByRole('searchbox', { name: 'Search questions' });
  await browse.fill('RepairDesk');
  await expect(chat.locator('.assistant-prompts').getByRole('button', { name: 'Tell me about RepairDesk.' })).toBeVisible();

  const input = chat.getByRole('textbox', { name: 'Your question' });
  await input.fill('Tell me about Repair');
  await expect(chat.getByRole('group', { name: 'Suggested completions' }).getByRole('button', { name: 'Tell me about RepairDesk.' })).toBeVisible();
  await input.press('ArrowDown');
  await expect(chat.getByRole('group', { name: 'Suggested completions' }).getByRole('button', { name: 'Tell me about RepairDesk.' })).toBeFocused();
  await page.keyboard.press('Enter');
  const log = chat.getByRole('log');
  await expect(log.getByRole('link', { name: 'Read case study · RepairDesk' })).toHaveAttribute('href', /\/work\/repairdesk\/$/);
  await expect(log.getByRole('link', { name: 'Visit project site · RepairDesk' })).toHaveAttribute('href', 'https://app.repairdesk.co/');
  await expect(log.getByRole('group', { name: 'Related questions' }).getByRole('button').first()).toBeVisible();
  await input.fill('Which technologies did he use there?');
  await input.press('Enter');
  await expect(log.getByRole('link', { name: 'Read case study · RepairDesk' })).toHaveCount(2);

  await chat.getByRole('button', { name: 'Maximize' }).click();
  await expect(chat.getByRole('button', { name: 'Restore size' })).toHaveAttribute('aria-pressed', 'true');
  await chat.getByRole('button', { name: 'Minimize' }).click();
  await expect(launcher(page)).toBeFocused();
  await launcher(page).click();
  await expect(log).toContainText('Which technologies did he use there?');
});

test('builds recruiter and client drafts and hands off to the contact form without submitting', async ({ page }) => {
  await startClosed(page);
  await page.goto('/services/');
  const posts = [];
  page.on('request', request => { if (request.method() === 'POST') posts.push(request.url()); });
  await launcher(page).click();
  const chat = dialog(page);
  const draft = chat.getByRole('region', { name: 'Inquiry draft' });
  await chat.getByRole('button', { name: 'I’m hiring a developer' }).click();
  for (const [label, value] of [
    ['What position are you hiring for?', 'Senior Laravel Engineer'],
    ['What is the working arrangement?', 'Remote'],
    ['What is the employment type?', 'Full-time'],
    ['What is the company name?', 'Example Recruiting'],
    ['How would you prefer Rao to contact you?', 'recruiter@example.test'],
  ]) {
    const field = draft.getByLabel(label);
    if (['Remote', 'Full-time'].includes(value)) await field.selectOption(value);
    else await field.fill(value);
    await draft.getByRole('button', { name: /^(?:Next|Review draft)$/ }).click();
  }
  await expect(draft.getByRole('textbox', { name: 'Inquiry draft' })).toHaveValue(/Company: Example Recruiting/);
  await expect(draft.getByRole('link', { name: 'Schedule Interview' })).toHaveAttribute('href', /^https:\/\/calendly.com\//);
  expect(posts).toHaveLength(0);
  await draft.getByRole('button', { name: 'Cancel draft' }).click();

  await chat.getByRole('button', { name: 'I have a project' }).click();
  for (const [label, value] of [
    ['What type of project do you need?', 'Payment reconciliation tool'],
    ['Is this a new or existing application?', 'Existing application'],
    ['What technologies are required?', 'Laravel and Vue.js'],
    ['What is your estimated budget?', 'To be discussed'],
    ['What is your expected timeline?', 'Eight weeks'],
    ['How can Rao contact you?', 'client@example.test'],
  ]) {
    const field = draft.getByLabel(label);
    if (value === 'Existing application') await field.selectOption(value);
    else await field.fill(value);
    await draft.getByRole('button', { name: /^(?:Next|Review draft)$/ }).click();
  }
  await expect(draft.getByRole('textbox', { name: 'Inquiry draft' })).toHaveValue(/Timeline: Eight weeks/);
  await expect(draft.getByRole('button', { name: 'Open email draft' })).toBeVisible();
  await expect(draft.getByRole('button', { name: 'Open WhatsApp draft' })).toBeVisible();
  await draft.getByRole('button', { name: 'Continue to Contact' }).click();
  await expect(page.getByLabel('Project scope')).toHaveValue(/Payment reconciliation tool/);
  await expect(page.getByText(/Draft added. Review it/)).toBeVisible();
  expect(posts).toHaveLength(0);
  expect(await page.evaluate(() => globalThis.sessionStorage.getItem('portfolio-inquiry-draft'))).toBeNull();
});

test('selects six languages and uses English for specialist answers awaiting translation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/work/');
  await launcher(page).click();
  const chat = dialog(page);
  const language = chat.locator('#assistant-language');
  await expect(language.locator('option')).toHaveText(['English', 'اردو', 'Español', 'Deutsch', 'Français', 'العربية']);
  for (const [locale, prompt, result] of [
    ['es', '¿Qué habilidades técnicas tiene Rao?', /Rao trabaja con PHP/],
    ['de', 'Kann Rao KI integrieren?', /Rao plant KI-Integrationen/],
    ['fr', 'Puis-je demander un devis ?', /Indiquez le périmètre/],
    ['ar', 'ما مهارات راؤ التقنية؟', /يعمل راؤ باستخدام/],
  ]) {
    await language.selectOption(locale);
    const field = chat.locator('#assistant-question');
    await field.fill(prompt);
    await field.press('Enter');
    await expect(chat.getByRole('log')).toContainText(result);
  }
  await expect(chat).toHaveAttribute('dir', 'rtl');
  const field = chat.locator('#assistant-question');
  await field.fill('Tell me about CardEye.');
  await field.press('Enter');
  await expect(chat.locator('.assistant-message[lang="en"]').last()).toContainText('Integrated payment providers', { ignoreCase: true });
});
