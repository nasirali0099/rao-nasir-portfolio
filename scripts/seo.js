import { profile } from '../content/profile.js';
import { escapeHtml as e } from './ui.js';

export const homepageSeo = {
  fullTitle: 'Rao Nasir | Senior Full-Stack Laravel & FinTech Developer',
  description: 'Senior full-stack developer with 7+ years in Laravel, PHP, Vue.js, payments, SaaS and APIs. Based in Pakistan and open to remote roles and contracts worldwide.',
};

export const defaultSocialImage = '/assets/media/social-preview.jpg';

export function createSeo(env = process.env) {
  const url = new URL(env.SITE_URL || profile.siteUrl);
  if (url.protocol !== 'https:' || url.pathname !== '/' || url.search || url.hash || url.username || url.password) {
    throw new Error('SITE_URL must be an HTTPS origin.');
  }
  const origin = url.origin;
  const absolute = path => new URL(path, origin).href;
  const preview = env.VERCEL_ENV === 'preview' || env.VERCEL_ENV === 'development';
  const production = !preview;
  const person = {
    '@type': 'Person', '@id': absolute('/#rao-nasir'), name: profile.name, url: absolute('/'),
    jobTitle: profile.title, description: profile.description, image: absolute(profile.portrait),
    homeLocation: { '@type': 'Place', name: profile.location },
    sameAs: [profile.links.GitHub, profile.links.LinkedIn, profile.links.Upwork, profile.links.Fiverr],
    knowsAbout: ['Laravel', 'PHP', 'Vue.js', 'Backend engineering', 'Payment processing', 'FinTech', 'SaaS applications', 'REST APIs', 'Database optimization'],
  };
  const website = {
    '@type': 'WebSite', '@id': absolute('/#website'), name: 'Rao Nasir Portfolio',
    url: absolute('/'), description: homepageSeo.description, inLanguage: 'en', publisher: { '@id': person['@id'] },
  };
  const author = { '@id': person['@id'] };
  const site = { '@id': website['@id'] };

  function metadata(path, { title = '', fullTitle = '', description, type = 'website', date = '', updated = '', noindex = false,
    image = defaultSocialImage, imageAlt = `${profile.name}, ${profile.title}`, schemas = [] }) {
    const pageUrl = absolute(path);
    const pageTitle = fullTitle || `${title} | ${profile.name}`;
    const tags = [
      ['name', 'description', description],
      ['name', 'robots', noindex || preview ? 'noindex, follow' : 'index, follow, max-image-preview:large'],
      ['property', 'og:locale', 'en_US'], ['property', 'og:type', type], ['property', 'og:title', pageTitle],
      ['property', 'og:description', description], ['property', 'og:url', pageUrl], ['property', 'og:site_name', website.name],
      ['property', 'og:image', absolute(image)], ['property', 'og:image:type', 'image/jpeg'],
      ['property', 'og:image:alt', imageAlt], ['property', 'og:image:width', '1200'], ['property', 'og:image:height', '630'],
      ['name', 'twitter:card', 'summary_large_image'], ['name', 'twitter:title', pageTitle], ['name', 'twitter:description', description],
      ['name', 'twitter:image', absolute(image)], ['name', 'twitter:image:alt', imageAlt],
    ];
    if (date) tags.push(['property', 'article:published_time', `${date}T00:00:00Z`]);
    if (updated) tags.push(['property', 'article:modified_time', `${updated}T00:00:00Z`]);
    if (production && path === '/') {
      if (env.GOOGLE_SITE_VERIFICATION?.trim()) tags.push(['name', 'google-site-verification', env.GOOGLE_SITE_VERIFICATION.trim()]);
      if (env.BING_SITE_VERIFICATION?.trim()) tags.push(['name', 'msvalidate.01', env.BING_SITE_VERIFICATION.trim()]);
    }
    return [
      `<title>${e(pageTitle)}</title>`,
      path === '/404.html' ? '' : `<link rel="canonical" href="${e(pageUrl)}">`,
      ...tags.map(([attribute, key, value]) => `<meta ${attribute}="${key}" content="${e(value)}">`),
      `<link rel="alternate" type="application/rss+xml" title="Engineering Insights" href="${e(absolute('/feed.xml'))}">`,
      ...[...schemas, ...(!noindex ? [person, website] : [])].map(schema =>
        `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', ...schema }).replaceAll('<', '\\u003c')}</script>`),
    ].filter(Boolean).join('\n  ');
  }

  const trail = items => ({
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, path], index) => ({
      '@type': 'ListItem', position: index + 1, name, item: absolute(path),
    })),
  });
  return { origin, absolute, preview, metadata, author, site, trail };
}
