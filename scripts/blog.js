import { readFile } from 'node:fs/promises';
import MarkdownIt from 'markdown-it';
import hljs from 'highlight.js/lib/core';
import php from 'highlight.js/lib/languages/php';
import sql from 'highlight.js/lib/languages/sql';
import { articles } from '../content/articles.js';
import { servicePages } from '../content/service-pages.js';
import { profile } from '../content/profile.js';
import { breadcrumbs } from './site.js';
import { action, escapeHtml as e, filterControls, filterEmpty, icon, section, slugify, tags } from './ui.js';

hljs.registerLanguage('php', php);
hljs.registerLanguage('sql', sql);

const markdown = new MarkdownIt({
  html: false,
  highlight: (source, language) => {
    if (!hljs.getLanguage(language)) return '';
    return `<pre class="highlight" tabindex="0"><code class="language-${e(language)}">${hljs.highlight(source, { language }).value}</code></pre>`;
  },
});

const dateFormat = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' });
const dateLabel = date => dateFormat.format(new Date(`${date}T00:00:00Z`));
const validDate = date => /^\d{4}-\d{2}-\d{2}$/.test(date) && new Date(`${date}T00:00:00Z`).toJSON()?.slice(0, 10) === date;

export async function loadArticles() {
  const slugs = new Set();
  const published = articles.filter(article => article.published);
  return Promise.all(published.map(async article => {
    if (slugify(article.slug) !== article.slug || slugs.has(article.slug) || !article.slug) {
      throw new Error(`Invalid or duplicate article slug: ${article.slug}`);
    }
    slugs.add(article.slug);
    if (!validDate(article.date) || (article.updated && (!validDate(article.updated) || article.updated < article.date))) {
      throw new Error(`Invalid publication date: ${article.slug}`);
    }

    const source = await readFile(new URL(`../content/articles/${article.slug}.md`, import.meta.url), 'utf8');
    /** @type {Record<string, unknown>} */
    const context = {};
    const tokens = markdown.parse(source, context);
    const outline = [];
    const ids = new Set();
    for (const [index, token] of tokens.entries()) {
      if (token.type !== 'heading_open') continue;
      if (token.tag === 'h1') throw new Error(`Use H2 or lower headings in ${article.slug}`);
      const title = tokens[index + 1].content;
      const base = slugify(title) || 'section';
      let id = base;
      let occurrence = 1;
      while (ids.has(id)) id = `${base}-${++occurrence}`;
      ids.add(id);
      token.attrSet('id', id);
      outline.push({ title, id, level: token.tag });
    }
    const words = source.replace(/```[\s\S]*?```/g, '').match(/[\p{L}\p{N}]+/gu)?.length || 0;
    if (!words || !outline.some(heading => heading.level === 'h2')) {
      throw new Error(`Published article needs a complete body and headings: ${article.slug}`);
    }

    return {
      ...article, path: `/blog/${article.slug}/`, words, minutes: Math.ceil(words / 210),
      outline, html: markdown.renderer.render(tokens, markdown.options, context),
      search: source.replace(/```[\s\S]*?```/g, '').replace(/\s+/g, ' ').trim(),
    };
  }));
}

function articleMeta(article) {
  return `<div class="article-meta"><time datetime="${article.date}">${dateLabel(article.date)}</time><span>${article.minutes} min read</span>${article.updated ? `<span>Updated <time datetime="${article.updated}">${dateLabel(article.updated)}</time></span>` : ''}</div>`;
}

function articleCard(article, filterable = false) {
  const search = [article.title, article.description, article.category, ...article.tags, article.search].join(' ');
  const attributes = filterable ? ` data-filter-item data-category="${e(article.category)}" data-tags="${e(article.tags.join('|'))}" data-search-text="${e(search)}"` : '';
  const symbol = { FinTech: 'credit', Backend: 'server', Performance: 'speed', Architecture: 'diagram' }[article.category] || 'book';
  return `<article class="card article-card" data-topic="${e(article.category)}"${attributes}>
  <div class="article-card-content">
  <div class="article-card-label"><span class="card-icon">${icon(symbol)}</span><p class="category">${e(article.category)}</p></div>
  <h3><a href="${article.path}">${e(article.title)}</a></h3><p>${e(article.description)}</p>
  ${articleMeta(article)}${tags(article.tags)}
  <a class="text-link" href="${article.path}">Read article <span class="sr-only">${e(article.title)}</span>${icon('arrow')}</a></div></article>`;
}

export function insightsSection(entries) {
  const featured = entries.filter(article => article.featured).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
  return entries.length ? section('insights', 'Technical blog & engineering insights', 'Notes from the engineering desk.', `
  <div class="grid cols-3">${(featured.length ? featured : entries.slice(0, 3)).map(article => articleCard(article)).join('')}</div>
  <div class="section-actions">${action('/blog/', 'Browse all articles')}</div>`) : '';
}

export function blogIndex(entries) {
  const sorted = [...entries].sort((a, b) => Number(b.featured) - Number(a.featured) || b.date.localeCompare(a.date));
  const feature = sorted.find(article => article.featured);
  const categories = [...new Set(entries.map(article => article.category))].sort();
  const tagOptions = [...new Set(entries.flatMap(article => article.tags))].sort();
  return `<div class="shell detail-page">${breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Engineering Insights' }])}
    <header class="detail-heading"><p class="eyebrow">Technical blog</p><h1>Engineering Insights</h1>
    <p class="lead">Practical writing on Laravel, payment integration, backend systems, and database performance.</p>
    <a class="text-link" href="/feed.xml">Subscribe via RSS</a></header>
    ${feature ? `<aside class="card blog-feature"><div><p class="category">Featured article</p><h2>${e(feature.title)}</h2><p>${e(feature.description)}</p></div>${action(feature.path, 'Read featured article', { primary: true })}</aside>` : ''}
    ${entries.length ? `<div data-filter><h2 class="archive-heading">All articles</h2>${filterControls(categories, { search: 'Search articles', tags: tagOptions })}
    <div class="grid cols-3">${sorted.map(article => articleCard(article, true)).join('')}</div>${filterEmpty}</div>` :
      '<p class="empty-state">No articles have been published yet.</p>'}</div>`;
}

export function articlePage(article, entries, url) {
  function relevance(other) {
    return Number(other.category === article.category) + other.tags.filter(tag => article.tags.includes(tag)).length;
  }
  const related = entries.filter(other => other !== article && relevance(other))
    .sort((a, b) => relevance(b) - relevance(a) || b.date.localeCompare(a.date)).slice(0, 3);
  const linkedIn = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
  const relatedServices = servicePages.filter(service => service.articles.includes(article.slug));

  return `<article class="detail-page shell">
    ${breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Engineering Insights', path: '/blog/' }, { name: article.title }])}
    <header class="detail-heading"><p class="eyebrow">${e(article.category)}</p><h1>${e(article.title)}</h1><p class="lead">${e(article.description)}</p>
    <div class="byline"><img src="${profile.portraitSmall}" width="37" height="37" alt=""><strong>${e(profile.name)}</strong>${articleMeta(article)}</div>${tags(article.tags)}
    </header>
    <div class="detail-layout article-layout">
    <aside class="detail-aside"><details class="card toc" data-article-contents><summary>On this page ${icon('chevron')}</summary>
      <nav aria-label="Table of contents"><ul role="list">${article.outline.map(item => `<li class="toc-${item.level}"><a href="#${item.id}">${e(item.title)}</a></li>`).join('')}</ul></nav></details>
      <div class="card share"><h2>Share</h2><a class="text-link" href="${e(linkedIn)}">Share on LinkedIn ${icon('external')}</a>
      <button class="button button-outline" type="button" data-copy-link hidden>Copy article link</button><p role="status" data-copy-status></p></div></aside>
    <div class="prose markdown">${article.html}</div></div>
    ${related.length ? `<section class="related-articles"><h2>Related articles</h2><div class="grid cols-3">${related.map(item => articleCard(item)).join('')}</div></section>` : ''}
    ${relatedServices.length ? `<section class="related-articles"><h2>Related development services</h2><div class="section-actions">${relatedServices.map(service => action(`/services/${e(service.slug)}/`, service.title)).join('')}</div></section>` : ''}
    <div class="section-actions">${action('/blog/', 'Back to Engineering Insights')}</div></article>`;
}
