import assert from 'node:assert/strict';
import test from 'node:test';
import { access, mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build } from '../scripts/build.js';
import { createSeo } from '../scripts/seo.js';
import { articles } from '../content/articles.js';
import { projects } from '../content/projects.js';

const origin = 'https://portfolio.example';

async function generate(t, env) {
  const dir = await mkdtemp(join(tmpdir(), 'portfolio-seo-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const output = join(dir, 'dist');
  await build({ output, staging: join(dir, 'staging'), env: { SITE_URL: origin, ...env } });
  return { output, read: file => readFile(join(output, file), 'utf8') };
}

const schemas = html => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
  .map(([, data]) => JSON.parse(data));

test('publishes canonical SEO pages, release-specific assets, and only indexable sitemap URLs', async t => {
  const { read, output } = await generate(t, {
    GOOGLE_SITE_VERIFICATION: 'google-example', BING_SITE_VERIFICATION: 'bing-example',
  });
  const homepage = await read('index.html');
  assert.match(homepage, /<title>Rao Nasir \| Senior Full-Stack Laravel &amp; FinTech Developer<\/title>/);
  assert.match(homepage, /name="description" content="Senior full-stack developer with 7\+ years in Laravel, PHP, Vue\.js, payments, SaaS and APIs\. Based in Pakistan and open to remote roles and contracts worldwide\."/);
  assert.match(homepage, /name="google-site-verification" content="google-example"/);
  assert.match(homepage, /name="msvalidate.01" content="bing-example"/);
  assert.doesNotMatch(homepage, /data-analytics-preferences|name="keywords"/);
  assert.deepEqual(schemas(homepage).map(item => item['@type']), ['ProfilePage', 'Person', 'WebSite']);
  assert.match(homepage, /<h1 id="hero-title"[^>]*>Senior Full-Stack Developer/);
  assert.match(homepage, /Lahore, Pakistan · UTC\+5/);
  assert.match(homepage, /Open to international remote roles and contract work\./);
  assert.match(homepage, /href="#projects" data-conversion="hero_case_studies_click">View Case Studies/);
  assert.match(homepage, /href="\/contact\/"[^>]*>Discuss a Project \/ Hire Me/);
  assert.match(homepage, /href="\/work\/cardeye\/"/);
  assert.match(homepage, /href="\/work\/repairdesk\/"/);
  assert.doesNotMatch(homepage, /id="business-problems"|data-hero-skills|calendly-inline-widget/);
  const remote = await read('remote-work/index.html');
  assert.match(remote, /Lahore, Pakistan \(UTC\+5\)/);
  assert.match(remote, /Full-time remote roles/);
  assert.match(remote, /Contract projects/);
  assert.match(remote, /scoped freelance project/);
  assert.match(await read('labs/trading-market-data/index.html'), /Engineering demonstration using synthetic\/paper data\. No live brokerage execution and no investment advice\./);
  assert.match(await read('services/index.html'), /id="business-problems"/);
  assert.match(await read('work/index.html'), /id="design-payments"/);
  assert.match(await read('work/cardeye/index.html'), /Platform figures reported by Developers Studio/);
  const [, assetDir] = homepage.match(/src="(\/assets\/v\/[a-f0-9]{16})\/script.js"/);
  for (const file of ['style.css', 'theme.js', 'script.js', 'contact.js', 'github.js']) {
    await access(join(output, '.' + assetDir, file));
  }
  const service = await read('services/payment-gateway-integration/index.html');
  assert.match(service, /rel="canonical" href="https:\/\/portfolio\.example\/services\/payment-gateway-integration\/"/);
  assert.deepEqual(schemas(service).map(item => item['@type']), ['BreadcrumbList', 'Service', 'Person', 'WebSite']);
  assert.doesNotMatch(service, /google-site-verification|msvalidate\.01/);
  const article = await read('blog/secure-webhooks-in-laravel/index.html');
  assert.ok(schemas(article).some(item => item['@type'] === 'Article' && item.datePublished === '2026-11-30'));
  const sitemap = await read('sitemap.xml');
  assert.match(sitemap, /<loc>https:\/\/portfolio\.example\/work\/<\/loc>/);
  assert.match(sitemap, /secure-webhooks-in-laravel\/<\/loc><lastmod>2026-11-30<\/lastmod>/);
  assert.doesNotMatch(sitemap, /404|airline-booking-system|Vercel|feed\.xml/i);
  assert.match(await read('work/airline-booking-system/index.html'), /name="robots" content="noindex, follow"/);
  assert.match(await read('robots.txt'), /Sitemap: https:\/\/portfolio\.example\/sitemap\.xml/);
  assert.match(await read('feed.xml'), /<rss version="2.0"/);
  assert.match(await read('llms.txt'), /https:\/\/portfolio\.example\/services\//);
});

const entities = { amp: '&', quot: '"', apos: "'", '#39': "'", lt: '<', gt: '>' };
const decode = value => value.replace(/&(amp|quot|apos|#39|lt|gt);/g, (_, entity) => entities[entity]);
const text = markup => decode(markup.replace(/<[^>]*>/g, '')).replace(/\s+/g, ' ').trim();
const attributes = markup => Object.fromEntries([...markup.matchAll(/\s([\w-]+)=(?:"([^"]*)"|'([^']*)')/g)]
  .map(([, name, double, single]) => [name, decode(double ?? single)]));
const routeFor = file => `/${file.replace(/(^|\/)index\.html$/, '$1')}`;
const fileFor = pathname => decodeURIComponent(pathname).slice(1) + (pathname.endsWith('/') ? 'index.html' : '');

async function generatedHtml(output, read) {
  const files = new Set(await readdir(output, { recursive: true }));
  const pages = new Map(await Promise.all([...files].filter(file => file.endsWith('.html')).map(async file => {
    const html = await read(file);
    const meta = [...html.matchAll(/<meta\b[^>]*>/g)].map(([tag]) => attributes(tag));
    return [routeFor(file), { html, meta }];
  })));
  return { files, pages };
}

test('audits metadata, sitemap, headings, JSON-LD, and internal links on every generated page', async t => {
  const { output, read } = await generate(t, { PORTFOLIO_ANALYTICS: '1' });
  const { files, pages } = await generatedHtml(output, read);
  const sitemap = [...(await read('sitemap.xml')).matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, value]) => decode(value));
  const indexable = new Set();
  const titles = new Set();
  const descriptions = new Set();
  const articleRoutes = new Set(articles.filter(article => article.published).map(article => `/blog/${article.slug}/`));
  assert.deepEqual([...(await read('robots.txt')).matchAll(/^Sitemap:\s*(\S+)$/gm)].map(([, url]) => url), [`${origin}/sitemap.xml`]);
  for (const route of ['/remote-work/', '/services/laravel-development/', '/services/payment-gateway-integration/',
    '/services/ai-integration/', '/labs/trading-market-data/']) {
    assert.ok(sitemap.includes(origin + route), `${route} is discoverable in the sitemap`);
  }

  for (const [route, { html, meta }] of pages) {
    const url = origin + route;
    for (const typed of meta) assert.notEqual(typed.name, 'keywords', route);
    function metaContent(key) {
      const tags = meta.filter(item => (item.name ?? item.property) === key);
      assert.equal(tags.length, 1, `${route} has one ${key} tag`);
      assert.ok(tags[0].content?.trim(), `${route} has a value for ${key}`);
      return tags[0].content;
    }

    const pageTitles = [...html.matchAll(/<title>([^<]*)<\/title>/g)].map(([, value]) => text(value));
    assert.equal(pageTitles.length, 1, route);
    const [title] = pageTitles;
    const description = metaContent('description');
    assert.ok(title && !titles.has(title), `${route} has a unique title`);
    assert.ok(!descriptions.has(description), `${route} has a unique description`);
    titles.add(title);
    descriptions.add(description);
    assert.match(html, /<html lang="en"(?:\s|>)/, route);
    const headings = [...html.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/g)];
    assert.equal(headings[0]?.[1], '1', `${route} starts with a page heading`);
    assert.equal(headings.filter(([, level]) => level === '1').length, 1, `${route} has one H1`);
    for (const [, level, heading] of headings) assert.ok(text(heading), `${route} has a nonempty H${level}`);
    for (const [index, [, level]] of headings.entries()) {
      if (index > 0) assert.ok(Number(level) <= Number(headings[index - 1][1]) + 1, `${route} skips to H${level}`);
    }

    const policy = metaContent('robots').split(',').map(directive => directive.trim());
    assert.ok(policy.includes('follow'), route);
    const mayIndex = !policy.includes('noindex');
    const canonicals = [...html.matchAll(/<link\b[^>]*>/g)].map(([tag]) => attributes(tag)).filter(tag => tag.rel === 'canonical');
    assert.equal(canonicals.length, route === '/404.html' ? 0 : 1, route);
    if (canonicals.length) {
      assert.equal(new URL(canonicals[0].href).protocol, 'https:', route);
      assert.equal(canonicals[0].href, url, route);
    }
    if (mayIndex) {
      assert.ok(policy.includes('index'), route);
      indexable.add(url);
    }

    for (const prefix of ['og:', 'twitter:']) {
      assert.equal(metaContent(`${prefix}title`), title, route);
      assert.equal(metaContent(`${prefix}description`), description, route);
      const image = new URL(metaContent(`${prefix}image`));
      assert.equal(image.origin, origin, route);
      assert.ok(files.has(fileFor(image.pathname)), `${route} references missing social image ${image.pathname}`);
      metaContent(`${prefix}image:alt`);
    }
    assert.equal(metaContent('og:url'), url, route);
    assert.equal(metaContent('og:type'), articleRoutes.has(route) ? 'article' : 'website', route);
    assert.equal(metaContent('og:image:type'), 'image/jpeg', route);
    assert.equal(metaContent('og:image:width'), '1200', route);
    assert.equal(metaContent('og:image:height'), '630', route);

    const json = schemas(html);
    const byType = type => json.filter(item => item['@type'] === type);
    for (const item of json) assert.equal(item['@context'], 'https://schema.org', route);
    for (const type of ['JobPosting', 'Review', 'AggregateRating']) assert.equal(byType(type).length, 0, route);
    const article = byType('Article');
    assert.equal(article.length, Number(articleRoutes.has(route)), route);
    if (mayIndex) {
      assert.equal(byType('Person').length, 1, route);
      assert.equal(byType('WebSite').length, 1, route);
      const [person] = byType('Person');
      const [site] = byType('WebSite');
      assert.equal(person.homeLocation.name, 'Lahore, Pakistan', route);
      assert.equal(site.inLanguage, 'en', route);
      assert.equal(site.publisher['@id'], person['@id'], route);
      if (article.length) {
        assert.equal(article[0].mainEntityOfPage, url, route);
        assert.equal(article[0].author['@id'], person['@id'], route);
      }
      if (route !== '/') {
        const trail = byType('BreadcrumbList');
        assert.equal(trail.length, 1, route);
        const items = trail[0].itemListElement;
        assert.ok(items.length >= 2, route);
        assert.equal(items.at(-1).item, url, route);
        const breadcrumb = html.match(/<nav\b[^>]*aria-label="Breadcrumb"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
        assert.ok(breadcrumb, `${route} has visible breadcrumb navigation`);
        const crumbs = [...breadcrumb.matchAll(/<li>([\s\S]*?)<\/li>/g)].map(([, value]) => text(value));
        assert.deepEqual(crumbs, items.map(item => item.name), route);
        for (const [index, item] of items.entries()) {
          assert.equal(item.position, index + 1, route);
          assert.ok(pages.has(new URL(item.item).pathname), `${route} has a broken breadcrumb to ${item.item}`);
        }
      }
    }

    for (const [, tagName, markup] of html.matchAll(/<(a|link|script|img|source|use)\b([^>]*)>/g)) {
      const { href, src, srcset, alt } = attributes(markup);
      if (tagName === 'img') assert.notEqual(alt, undefined, `${route} has an image without alt text: ${src}`);
      const responsiveImages = srcset?.split(',').map(part => part.trim().split(/\s+/)[0]) ?? [];
      for (const value of [href, src, ...responsiveImages].filter(Boolean)) {
        const target = new URL(value, url);
        if (target.origin !== origin) continue;
        const from = `${route} links to ${value}`;
        assert.ok(files.has(fileFor(target.pathname)), from);
        if (pages.has(target.pathname) && target.hash) {
          const fragment = decodeURIComponent(target.hash.slice(1));
          const destination = pages.get(target.pathname)?.html;
          const ids = [...(destination ?? '').matchAll(/\sid="([^"]*)"/g)].map(([, id]) => decode(id));
          assert.ok(ids.includes(fragment), `${from} with a missing fragment`);
        }
      }
    }
  }

  assert.equal(new Set(sitemap).size, sitemap.length, 'Sitemap has no duplicate URLs');
  assert.deepEqual(new Set(sitemap), indexable, 'Sitemap contains exactly the built canonical indexable pages');
});

test('publishes sourced case studies while keeping limited projects as noindex overviews', async t => {
  const { read } = await generate(t);
  const sitemap = await read('sitemap.xml');
  const caseSections = [
    'context', 'business-problem', 'my-role', 'contribution', 'constraints', 'architecture', 'data-api-flows',
    'failure-handling', 'security-reliability', 'testing', 'tradeoffs', 'outcome', 'metrics', 'metric-source',
    'technologies', 'related-services',
  ];
  for (const project of projects) {
    const page = await read(`work/${project.slug}/index.html`);
    const url = `<loc>${origin}/work/${project.slug}/</loc>`;
    if (project.overviewOnly) {
      assert.match(page, /Project overview/);
      assert.match(page, /name="robots" content="noindex, follow"/);
      assert.ok(!sitemap.includes(url), project.slug);
      assert.doesNotMatch(page, /id="contribution"/);
    } else {
      assert.ok(sitemap.includes(url), project.slug);
      const ids = [...page.matchAll(/<section id="([^"]+)"/g)].map(([, id]) => id);
      assert.deepEqual(ids, caseSections, project.slug);
    }
  }

  const cardeye = await read('work/cardeye/index.html');
  assert.match(cardeye, /id="metrics"[^>]*>[\s\S]*?7M\+[\s\S]*?€282M\+[\s\S]*?99\.9%/);
  assert.match(cardeye, /id="metric-source"[^>]*>[\s\S]*?Platform figures reported by Developers Studio[\s\S]*?Secure Payments Without Borders[\s\S]*?href="\/#stats"/);
  assert.match(cardeye, /illustrative reference/);
  assert.match(cardeye, /href="\/contact\/\?service=Payment%20Gateway%20Integration#contact"/);
  assert.match(cardeye, /href="\/work\/repairdesk\/"/);
  const repairdesk = await read('work/repairdesk/index.html');
  assert.match(repairdesk, /Laravel and Yii2[\s\S]*?MySQL schemas, REST APIs, and Vue\.js dashboards/);
  assert.match(repairdesk, /No project-specific measurements are available/);
  assert.match(repairdesk, /href="\/work\/cardeye\/"/);
  assert.doesNotMatch(repairdesk, /7M\+|€282M\+|99\.9%/);
  assert.match(await read('index.html'), /href="\/work\/cardeye\/#contribution"/);
  assert.match(await read('services/payment-gateway-integration/index.html'), /href="\/work\/cardeye\/#contribution"/);
  assert.match(await read('blog/secure-webhooks-in-laravel/index.html'), /href="\/work\/cardeye\/#architecture"/);
  assert.match(await read('blog/optimizing-mysql-queries/index.html'), /href="\/work\/repairdesk\/#contribution"/);
});

test('preview builds keep the preferred origin and emit no indexing, verification, or analytics signals', async t => {
  const { output, read } = await generate(t, {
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
  const { pages } = await generatedHtml(output, read);
  for (const [route, { meta }] of pages) {
    assert.equal(meta.find(item => item.name === 'robots')?.content, 'noindex, follow', route);
  }
});

test('rejects a noncanonical domain configuration', () => {
  for (const SITE_URL of ['http://portfolio.example', 'https://portfolio.example/branch', 'https://portfolio.example/?campaign=1']) {
    assert.throws(() => createSeo({ SITE_URL }), /HTTPS origin/);
  }
});

test('keeps optional provider flags and page events scoped to the intended builds', async t => {
  const { read } = await generate(t, { PORTFOLIO_ANALYTICS: '0', PORTFOLIO_VERCEL_CUSTOM_EVENTS: '1', GA4_MEASUREMENT_ID: 'G-TESTID' });
  const homepage = await read('index.html');
  assert.match(homepage, /data-analytics data-vercel="false" data-vercel-events="false" data-ga4="G-TESTID"/);
  assert.doesNotMatch(homepage, /googletagmanager\.com\/gtag\/js|\/_vercel\/insights\/script\.js/);
  assert.match(await read('work/cardeye/index.html'), /data-page-event="case_study_view"/);
  assert.doesNotMatch(await read('work/index.html'), /data-page-event/);
  assert.doesNotMatch(await read('work/airline-booking-system/index.html'), /data-page-event/);
  assert.match(await read('services/ai-integration/index.html'), /data-page-event="ai_lab_open"/);
  assert.match(await read('labs/trading-market-data/index.html'), /data-page-event="trading_lab_open"/);
});
