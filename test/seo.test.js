import assert from 'node:assert/strict';
import test from 'node:test';
import { access, mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build } from '../scripts/build.js';
import { createSeo } from '../scripts/seo.js';

const origin = 'https://portfolio.example';

async function generate(t, env) {
  const dir = await mkdtemp(join(tmpdir(), 'portfolio-seo-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const output = join(dir, 'dist');
  await build({ output, staging: join(dir, 'staging'), env: { SITE_URL: origin, ...env } });
  return { output, read: file => readFile(join(output, file), 'utf8') };
}

const schemas = html => [...html.matchAll(/<script type="application\/ld\+json">([^<]+)<\/script>/g)]
  .map(([, data]) => JSON.parse(data));

test('publishes canonical SEO pages, release-specific assets, and only indexable sitemap URLs', async t => {
  const { read, output } = await generate(t, {
    GOOGLE_SITE_VERIFICATION: 'google-example', BING_SITE_VERIFICATION: 'bing-example',
  });
  const homepage = await read('index.html');
  assert.match(homepage, /<title>Rao Nasir \| Senior Laravel &amp; FinTech Software Engineer<\/title>/);
  assert.match(homepage, /name="google-site-verification" content="google-example"/);
  assert.match(homepage, /name="msvalidate.01" content="bing-example"/);
  assert.doesNotMatch(homepage, /data-analytics-preferences|name="keywords"/);
  assert.deepEqual(schemas(homepage).map(item => item['@type']), ['ProfilePage', 'WebSite', 'FAQPage']);
  const [, assetDir] = homepage.match(/src="(\/assets\/v\/[a-f0-9]{16})\/script.js"/);
  for (const file of ['style.css', 'theme.js', 'script.js', 'contact.js', 'github.js']) {
    await access(join(output, '.' + assetDir, file));
  }
  const service = await read('services/payment-gateway-integration/index.html');
  assert.match(service, /rel="canonical" href="https:\/\/portfolio\.example\/services\/payment-gateway-integration\/"/);
  assert.deepEqual(schemas(service).map(item => item['@type']), ['BreadcrumbList', 'Service']);
  assert.doesNotMatch(service, /google-site-verification|msvalidate\.01/);
  const article = await read('blog/secure-webhooks-in-laravel/index.html');
  assert.ok(schemas(article).some(item => item['@type'] === 'BlogPosting' && item.datePublished === '2026-11-30'));
  const sitemap = await read('sitemap.xml');
  assert.match(sitemap, /secure-webhooks-in-laravel\/<\/loc><lastmod>2026-11-30<\/lastmod>/);
  assert.doesNotMatch(sitemap, /404|airline-booking-system|Vercel|feed\.xml/i);
  assert.match(await read('work/airline-booking-system/index.html'), /name="robots" content="noindex, follow"/);
  assert.match(await read('robots.txt'), /Sitemap: https:\/\/portfolio\.example\/sitemap\.xml/);
  assert.match(await read('feed.xml'), /<rss version="2.0"/);
  assert.match(await read('llms.txt'), /https:\/\/portfolio\.example\/services\//);
});

test('preview builds keep the preferred origin and emit no indexing, verification, or analytics signals', async t => {
  const { read } = await generate(t, {
    VERCEL_ENV: 'preview', VERCEL_URL: 'temporary-preview.vercel.app', PORTFOLIO_ANALYTICS: '1',
    GA4_MEASUREMENT_ID: 'G-EXAMPLE123', GOOGLE_SITE_VERIFICATION: 'google-example',
  });
  const homepage = await read('index.html');
  assert.match(homepage, /rel="canonical" href="https:\/\/portfolio\.example\/"/);
  assert.match(homepage, /name="robots" content="noindex, follow"/);
  assert.doesNotMatch(homepage, /temporary-preview|google-site-verification|data-analytics-preferences/);
  assert.doesNotMatch(await read('robots.txt'), /Sitemap:|Disallow: \/\s*$/m);
  assert.doesNotMatch(await read('sitemap.xml'), /<loc>/);
  await assert.rejects(read('llms.txt'), { code: 'ENOENT' });
});

test('rejects a noncanonical domain configuration', () => {
  for (const SITE_URL of ['http://portfolio.example', 'https://portfolio.example/branch', 'https://portfolio.example/?campaign=1']) {
    assert.throws(() => createSeo({ SITE_URL }), /HTTPS origin/);
  }
});
