import { expect, test } from './fixtures.js';

test.use({ reducedMotion: 'reduce', viewport: { width: 390, height: 844 } });

test('mobile menu, focus indicators, inquiry labels, and reduced motion work by keyboard', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).toBeFocused();
  await expect(skip).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Enter');
  await expect(page.locator('#main')).toBeFocused();
  expect(await page.locator('html').evaluate(root => globalThis.getComputedStyle(root).scrollBehavior)).toBe('auto');
  await expect(page.locator('.button').first()).toHaveCSS('transition-duration', '0s');

  const menu = page.getByRole('button', { name: 'Toggle navigation' });
  await menu.focus();
  await page.keyboard.press('Enter');
  const nav = page.getByRole('navigation', { name: 'Main navigation' });
  await expect(nav.getByRole('link', { name: 'Case Studies' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
  await expect(menu).toHaveAttribute('aria-expanded', 'false');

  await page.goto('/contact/');
  const guide = page.getByLabel('What brings you here?');
  await expect(guide).toBeVisible();
  await guide.selectOption({ label: 'AI automation project' });
  const description = page.getByLabel('Automation workflow');
  await expect(description).toHaveAccessibleDescription(/current manual workflow/);
  await description.focus();
  await page.keyboard.press('Alt+Shift+k');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(description).toBeFocused();
});
