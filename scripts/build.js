import { access, cp, mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { basename, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { profile } from '../content/profile.js';
import { faqs } from '../content/services.js';
import { servicePages } from '../content/service-pages.js';
import { architectures } from '../content/architecture.js';
import { assistantKnowledge } from '../content/assistant.js';
import { architectureSection, githubSection } from './advanced.js';
import { articlePage, blogIndex, loadArticles } from './blog.js';
import { projects } from '../content/projects.js';
import { bookingLink, home, layout, workIndex, workPage } from './site.js';
import { contactPage, privacyPage, remoteWork, remoteWorkPage, serviceDetail, servicesIndex, servicePath, tradingLab, tradingLabPage } from './seo-pages.js';
import { createSeo, defaultSocialImage, homepageSeo } from './seo.js';
import { escapeHtml as e, slugify } from './ui.js';

const root = fileURLToPath(new URL('../', import.meta.url));

function registerSlug(slug, slugs, section) {
  if (!slug || slugify(slug) !== slug || slugs.has(slug)) throw new Error(`Invalid or duplicate ${section} slug: ${slug}`);
  slugs.add(slug);
}

export async function build({ output = resolve(root, 'dist'), staging = resolve(root, '.dist-build'), env = process.env } = {}) {
  const { origin, absolute, author, site, preview, metadata, trail } = createSeo(env);
  const template = await readFile(resolve(root, 'index.html'), 'utf8');
  const pages = [];
  const articles = await loadArticles();
  const existingVercelProduction = env.VERCEL === '1' && env.VERCEL_ENV === 'production' && origin === profile.siteUrl;
  const ga4 = env.GA4_MEASUREMENT_ID?.trim() || '';
  if (ga4 && !/^G-[A-Z0-9]+$/.test(ga4)) throw new Error('Invalid GA4_MEASUREMENT_ID.');
  const vercelAnalytics = env.PORTFOLIO_ANALYTICS === '1' ||
    (env.PORTFOLIO_ANALYTICS !== '0' && existingVercelProduction);
  const analytics = !preview && (vercelAnalytics || ga4)
    ? { vercel: vercelAnalytics, ga4, vercelEvents: vercelAnalytics && env.PORTFOLIO_VERCEL_CUSTOM_EVENTS === '1' } : null;
  const clientFiles = ['style.css', 'theme.js', 'script.js', 'github.js', 'contact.js', 'inquiry-options.js', 'inquiry-tools.js', 'command-palette.js', 'workflow-router.js', 'trading-lab.js', 'paper-market.js'];
  if (analytics) clientFiles.push('analytics.js');
  const fuseSource = new URL(import.meta.resolve('fuse.js/min-basic'));
  const assistantAssets = new Map([
    ...await Promise.all(['portfolio-assistant.js', 'portfolio-assistant.css', 'assistant-search.js', 'assistant-copy.js', 'assistant-leads.js'].map(async file =>
      /** @type {[string, Buffer]} */ ([file, await readFile(resolve(root, 'assets', file))]))),
    ['portfolio-fuse.js', await readFile(fuseSource)],
    ['fuse-license.txt', await readFile(new URL('../LICENSE', fuseSource))],
    ['assistant-knowledge.json', Buffer.from(JSON.stringify(assistantKnowledge(bookingLink)))],
  ]);
  const revision = createHash('sha256');
  for (const file of clientFiles) revision.update(file + '\0').update(await readFile(resolve(root, 'assets', file)));
  for (const [file, contents] of assistantAssets) revision.update(file + '\0').update(contents);
  const clientPath = `/assets/v/${revision.digest('hex').slice(0, 16)}/`;
  const clientEntries = new Set(['style.css', 'theme.js', 'script.js', 'analytics.js']);

  async function page(path, options) {
    const { body, homePage = false, noindex = false, lastmod = '', image = defaultSocialImage, pageEvent = '' } = options;
    await access(resolve(staging, `.${image}`));
    const head = metadata(path, options);
    const html = template.replace('<!-- head -->', () => head)
      .replace('<!-- body -->', () => layout(body, { home: homePage, path, analytics, pageEvent: noindex ? '' : pageEvent }))
      .replace(/(href|src)="\/assets\/([^"]+)"/g, (attribute, name, file) =>
        clientEntries.has(file) ? `${name}="${clientPath}${file}"` : attribute);
    const filepath = resolve(staging, `.${path}${path.endsWith('/') ? 'index.html' : ''}`);
    await mkdir(dirname(filepath), { recursive: true });
    await writeFile(filepath, html);
    if (!noindex && !preview) pages.push({ url: absolute(path), lastmod });
  }

  await rm(staging, { recursive: true, force: true });
  await mkdir(resolve(staging, 'assets'), { recursive: true });
  const clientOutput = resolve(staging, `.${clientPath}`);
  await mkdir(clientOutput, { recursive: true });
  for (const file of clientFiles) await cp(resolve(root, 'assets', file), resolve(clientOutput, file));
  for (const [file, contents] of assistantAssets) await writeFile(resolve(clientOutput, file), contents);
  const portraitSource = resolve(root, 'assets/media/my-pic.png');
  for (const asset of [...clientFiles, 'favicon.svg', 'fonts', 'media', basename(profile.resume)]) {
    await cp(resolve(root, 'assets', asset), resolve(staging, 'assets', asset), {
      recursive: true, filter: source => source !== portraitSource && !basename(source).startsWith('.'),
    });
  }

  await page('/', {
    ...homepageSeo,
    body: home(),
    schemas: [
      { '@type': 'ProfilePage', url: absolute('/'), mainEntity: author, isPartOf: site, inLanguage: 'en' },
    ],
    homePage: true,
  });

  await page('/work/', {
    title: 'Case studies and project work',
    description: 'Explore Rao Nasir’s work on payment infrastructure, SaaS, Laravel APIs, and Vue.js dashboards.',
    body: workIndex({ architecture: architectureSection(), github: githubSection() }),
    schemas: [trail([['Home', '/'], ['Case studies', '/work/']])],
  });
  const projectSlugs = new Set();
  for (const project of projects) {
    registerSlug(project.slug, projectSlugs, 'case study');
    const path = `/work/${project.slug}/`;
    const example = architectures.find(design => design.id === project.architecture);
    await page(path, {
      title: `${project.name} ${project.overviewOnly ? 'Project' : 'Case Study'}`, description: project.summary,
      body: workPage(project, example), noindex: Boolean(project.overviewOnly),
      pageEvent: 'case_study_view',
      ...(project.slug === 'cardeye' ? { image: '/assets/media/cardeye-social.jpg', imageAlt: 'CardEye payment gateway case study' } : {}),
      schemas: [
        trail([['Home', '/'], ['Case studies', '/work/'], [project.name, path]]),
        ...(!project.overviewOnly ? [{
          '@type': 'CreativeWork', name: `${project.name} case study`, description: project.summary, url: absolute(path),
          genre: project.category, author, about: { '@type': 'Thing', name: project.name },
          ...(project.screenshots?.[0] && !project.screenshots[0].illustrative ? { image: absolute(project.screenshots[0].src) } : {}),
        }] : []),
      ],
    });
  }

  await page('/services/', {
    title: 'Laravel, Full-Stack and FinTech Development Services',
    description: 'Compare Laravel and Vue.js development, payment gateway integration, SaaS, API integration, and workflow automation services from Rao Nasir.',
    body: servicesIndex(),
    schemas: [trail([['Home', '/'], ['Development services', '/services/']]), {
      '@type': 'FAQPage', mainEntity: faqs.map(([question, answer]) => ({
        '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: answer },
      })),
    }],
  });
  const serviceSlugs = new Set();
  const articleSlugs = new Set(articles.map(article => article.slug));
  for (const service of servicePages) {
    registerSlug(service.slug, serviceSlugs, 'service');
    if (service.projects.some(slug => !projectSlugs.has(slug)) || service.articles.some(slug => !articleSlugs.has(slug))) {
      throw new Error(`Unknown project or published article referenced by ${service.slug}`);
    }
    const path = servicePath(service);
    await page(path, {
      title: service.title, description: service.description, body: serviceDetail(service, articles),
      pageEvent: service.slug === 'ai-integration' ? 'ai_lab_open' : '',
      schemas: [
        trail([['Home', '/'], ['Development services', '/services/'], [service.title, path]]),
        { '@type': 'Service', name: service.title, serviceType: service.service, description: service.description,
          url: absolute(path), provider: author },
      ],
    });
  }
  await page(remoteWork.path, {
    ...remoteWork, body: remoteWorkPage(), schemas: [trail([['Home', '/'], [remoteWork.title, remoteWork.path]])],
  });
  await page(tradingLab.path, {
    ...tradingLab, body: tradingLabPage(), pageEvent: 'trading_lab_open', schemas: [trail([['Home', '/'], [tradingLab.title, tradingLab.path]])],
  });
  await page('/contact/', {
    title: 'Contact for Laravel projects and remote roles',
    description: 'Contact Rao Nasir to discuss a Laravel integration, backend performance, a SaaS release, or a remote senior software engineering role.',
    body: contactPage(), schemas: [trail([['Home', '/'], ['Contact', '/contact/']])],
  });
  await page('/privacy/', {
    title: 'Portfolio privacy', description: 'How Rao Nasir’s portfolio handles inquiries, scheduling, analytics preferences, and rate limiting.',
    body: privacyPage(), schemas: [trail([['Home', '/'], ['Privacy', '/privacy/']])],
  });

  await page('/blog/', {
    title: 'Engineering Insights', description: 'Practical articles on Laravel backends, payment integration, and database performance.',
    body: blogIndex(articles), noindex: !articles.length,
    schemas: [trail([['Home', '/'], ['Engineering Insights', '/blog/']])],
  });
  for (const article of articles) {
    await page(article.path, {
      title: article.title, description: article.description, body: articlePage(article, articles, absolute(article.path)),
      type: 'article', date: article.date, updated: article.updated || '', lastmod: article.updated || article.date,
      ...(article.socialImage ? { image: article.socialImage, imageAlt: article.title } : {}),
      schemas: [
        trail([['Home', '/'], ['Engineering Insights', '/blog/'], [article.title, article.path]]),
        {
          '@type': 'Article', headline: article.title, description: article.description,
          url: absolute(article.path), mainEntityOfPage: absolute(article.path), datePublished: article.date,
          ...(article.updated ? { dateModified: article.updated } : {}), inLanguage: 'en',
          author, publisher: author, image: absolute(article.socialImage || defaultSocialImage), articleSection: article.category, wordCount: article.words,
        },
      ],
    });
  }

  await page('/404.html', {
    title: 'Page not found', description: 'Find case studies, services, and contact information for Rao Nasir.',
    body: '<div class="shell detail-page"><div class="detail-heading"><h1>Page not found</h1><p class="lead">This link may have moved.</p><div class="section-actions"><a class="button button-primary" href="/">Back to the portfolio</a></div></div></div>',
    noindex: true,
  });

  const robotsRules = (await readFile(resolve(root, 'robots.txt'), 'utf8')).replace(/^Sitemap:.*$/gim, '').trimEnd();
  const robots = `${robotsRules}\n${preview ? '' : `\nSitemap: ${absolute('/sitemap.xml')}\n`}`;
  await writeFile(resolve(staging, 'robots.txt'), robots);
  await writeFile(resolve(staging, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(({ url, lastmod }) => `  <url><loc>${e(url)}</loc>${lastmod ? `<lastmod>${e(lastmod)}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`);
  const feed = articles.slice().sort((a, b) => b.date.localeCompare(a.date)).map(article => {
    const url = e(absolute(article.path));
    const published = new Date(`${article.date}T00:00:00Z`).toUTCString();
    return `<item><title>${e(article.title)}</title><link>${url}</link><guid>${url}</guid><pubDate>${published}</pubDate><description>${e(article.description)}</description></item>`;
  });
  await writeFile(resolve(staging, 'feed.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>Rao Nasir’s Engineering Insights</title><link>${e(absolute('/blog/'))}</link><description>Articles about Laravel, payments, backend systems, and database performance.</description><language>en</language><atom:link href="${e(absolute('/feed.xml'))}" rel="self" type="application/rss+xml"/>\n${feed.join('\n')}\n</channel></rss>\n`);
  const directory = [
    '# Rao Nasir', '', `> ${profile.title} based in ${profile.location}. ${profile.description}`, '',
    '## Portfolio', '', `- [Homepage](${absolute('/')})`, `- [Development services](${absolute('/services/')})`,
    `- [Case studies and project work](${absolute('/work/')})`, `- [CardEye case study](${absolute('/work/cardeye/')})`, `- [RepairDesk case study](${absolute('/work/repairdesk/')})`,
    `- [Engineering articles](${absolute('/blog/')})`, `- [Remote work and availability](${absolute(remoteWork.path)})`,
    `- [Trading and market-data lab](${absolute(tradingLab.path)})`, `- [Contact](${absolute('/contact/')})`, '',
    '## Services', '', ...servicePages.map(service => `- [${service.title}](${absolute(servicePath(service))}): ${service.description}`), '',
  ];
  if (!preview) await writeFile(resolve(staging, 'llms.txt'), directory.join('\n'));
  await rm(output, { recursive: true, force: true });
  await rename(staging, output);
  console.log(`Built ${pages.length} indexable pages in dist/.`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await build();
}
