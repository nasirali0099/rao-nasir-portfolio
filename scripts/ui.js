export const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, character =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);

const paths = {
  arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  external: '<path d="M6 18 18 6M8 6h10v10"/>',
  down: '<path d="M12 4v15m-6-6 6 6 6-6"/>',
  up: '<path d="M12 20V5m-6 6 6-6 6 6"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19"/>',
  moon: '<path d="M20 15.5A8.5 8.5 0 0 1 8.5 4 8.5 8.5 0 1 0 20 15.5Z"/>',
  download: '<path d="M12 3v12m-4-4 4 4 4-4M4 17v4h16v-4"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18m-9-9a15 15 0 0 1 0 18m0-18a15 15 0 0 0 0 18"/>',
  pin: '<path d="M19 10c0 5-7 10-7 10s-7-5-7-10a7 7 0 0 1 14 0Z"/><circle cx="12" cy="10" r="2"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  credit: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18m-14 5h4"/>',
  award: '<circle cx="12" cy="9" r="5"/><path d="m9 13-2 8 5-3 5 3-2-8"/>',
  star: '<path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z"/>',
  server: '<rect x="4" y="4" width="16" height="7" rx="1.5"/><rect x="4" y="13" width="16" height="7" rx="1.5"/><path d="M8 7.5h.01M8 16.5h.01m4-9h4m-4 9h4"/>',
  browser: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18m-14-2h.01m3 0h.01"/>',
  code: '<path d="m8 6-5 6 5 6m8-12 5 6-5 6m-2-14-4 16"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5m-18 4 9 5 9-5"/>',
  braces: '<path d="M9 4H8a2 2 0 0 0-2 2v3a3 3 0 0 1-3 3 3 3 0 0 1 3 3v3a2 2 0 0 0 2 2h1m6-16h1a2 2 0 0 1 2 2v3a3 3 0 0 0 3 3 3 3 0 0 0-3 3v3a2 2 0 0 1-2 2h-1"/>',
  plug: '<path d="m9 3 0 5m6-5v5M7 8h10v3a5 5 0 0 1-10 0V8Zm5 8v5"/>',
  database: '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6m-16 6c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  repeat: '<path d="m16 3 3 3-3 3M5 11V9a3 3 0 0 1 3-3h11m-11 9-3 3 3 3m11-8v2a3 3 0 0 1-3 3H5"/>',
  shield: '<path d="M12 22s7-3 7-10V5l-7-3-7 3v7c0 7 7 10 7 10Z"/><path d="m9 12 2 2 4-4"/>',
  tools: '<path d="m14 7 3 3 4-4a6 6 0 0 1-8 8l-6 6a2.1 2.1 0 0 1-3-3l6-6a6 6 0 0 1 8-8l-4 4Z"/>',
  spark: '<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Z"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  diagram: '<rect x="9" y="3" width="6" height="5" rx="1"/><rect x="3" y="16" width="6" height="5" rx="1"/><rect x="15" y="16" width="6" height="5" rx="1"/><path d="M12 8v4m-6 4v-4h12v4"/>',
  speed: '<path d="M4 18a9 9 0 1 1 16 0H4Zm8-3 4-5m-8 0 .1.1"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  message: '<path d="M21 11a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5ZM8 11h.01m4 0h.01m4 0h.01"/>',
  whatsapp: '<path d="M3 21 4.5 16.2a8.8 8.8 0 1 1 3.3 3.4L3 21Z" stroke-width="1.9"/><path fill="currentColor" stroke="none" d="M8.2 7.7c.25-.3.55-.4.9-.4h.4c.22 0 .36.12.46.35l1.03 2.42c.1.22.06.42-.08.59l-.72.86a6 6 0 0 0 2.93 2.85l.85-1.03c.17-.2.35-.22.58-.1l2.3 1.1c.24.12.33.3.31.53-.09 1.08-.8 1.87-1.99 1.95-1.25.08-2.86-.59-4.4-1.8-1.55-1.22-2.75-2.95-3.1-4.35-.26-1.12-.04-2.24.53-2.97Z"/>',
  education: '<path d="m3 9 9-5 9 5-9 5-9-5Zm4 2v5c3 2 7 2 10 0v-5m4-2v6"/>',
  wallet: '<path d="M20 8V6a2 2 0 0 0-2-2H6a3 3 0 0 0 0 6h14v10H6a3 3 0 0 1-3-3V7m17 6h-4a2 2 0 1 0 0 4h4"/>',
  heart: '<path d="M12 20 4.5 12.6a5 5 0 1 1 7.5-6.5 5 5 0 1 1 7.5 6.5L12 20Z"/>',
  book: '<path d="M5 4h14v16H6a2 2 0 0 1 0-4h13M5 4a2 2 0 0 0-2 2v12m6-9h6"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  linkedin: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 10v6m0-9h.01m4 9v-6m0 2a2 2 0 0 1 4 0v4"/>',
  github: '<path d="M9 19c-4 1-4-2-6-2m12 5v-3.8a3.3 3.3 0 0 0-.9-2.6c3-.3 6-1.5 6-6.7a5 5 0 0 0-1.4-3.5 4.6 4.6 0 0 0-.1-3.5s-1.1-.4-3.6 1.4a12.3 12.3 0 0 0-6 0C6.5 1.5 5.4 1.9 5.4 1.9a4.6 4.6 0 0 0-.1 3.5A5 5 0 0 0 4 9c0 5.2 3 6.4 6 6.7a3.3 3.3 0 0 0-1 2.6V22"/>',
  search: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/>',
  plus: '<path d="M5 12h14m-7-7v14"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  phone: '<path d="M8 3H4a1 1 0 0 0-1 1 17 17 0 0 0 17 17 1 1 0 0 0 1-1v-4l-5-2-2 2a13 13 0 0 1-6-6l2-2-2-5Z"/>',
};

export function sprite() {
  return `<svg xmlns="http://www.w3.org/2000/svg" class="sprite" aria-hidden="true" focusable="false">${Object.entries(paths).map(([name, path]) => `<symbol id="i-${name}" viewBox="0 0 24 24">${path}</symbol>`).join('')}</svg>`;
}

export function icon(name, className = '') {
  if (!Object.hasOwn(paths, name)) throw new Error(`Unknown icon: ${name}`);
  return `<svg class="icon ${className}" aria-hidden="true" focusable="false"><use href="#i-${name}"></use></svg>`;
}

export function tags(items = []) {
  return items.length ? `<ul class="tags" role="list">${items.map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ul>` : '';
}

export const slugify = value => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function section(id, label, title, content, { intro = '', className = '' } = {}) {
  return `<section id="${id}" class="site-section ${className}" aria-labelledby="${id}-title">
  <div class="shell"><header class="section-heading">${label ? `<p class="eyebrow">${escapeHtml(label)}</p>` : ''}<h2 id="${id}-title">${escapeHtml(title)}</h2>${intro ? `<p class="section-intro">${escapeHtml(intro)}</p>` : ''}</header>
  ${content}</div></section>`;
}

export function action(href, label, { primary = false, symbol = 'arrow', download = false, projectType = '', conversion = '' } = {}) {
  return `<a class="button ${primary ? 'button-primary' : 'button-outline'}" href="${escapeHtml(href)}"${download ? ' download' : ''}${projectType ? ` data-project-type="${escapeHtml(projectType)}"` : ''}${conversion ? ` data-conversion="${escapeHtml(conversion)}"` : ''}>${escapeHtml(label)}${symbol ? icon(symbol) : ''}</a>`;
}

export function filterControls(categories, { search = '', tags: tagOptions = [], allLabel = 'All', label = 'Filter by category' } = {}) {
  return `<div class="filters" hidden data-controls>
    <div class="filter-options" role="group" aria-label="${escapeHtml(label)}">
      <button class="filter-button" type="button" data-category="" aria-pressed="true">${escapeHtml(allLabel)}</button>
      ${categories.map(category => `<button class="filter-button" type="button" data-category="${escapeHtml(category)}" aria-pressed="false">${escapeHtml(category)}</button>`).join('')}
    </div>
    ${search ? `<label class="search-field">${icon('search')}<span class="sr-only">${escapeHtml(search)}</span><input type="search" data-search placeholder="${escapeHtml(search)}"></label>` : ''}
    ${tagOptions.length ? `<label class="tag-filter"><span class="sr-only">Article tag</span><select data-tag><option value="">All tags</option>${tagOptions.map(tag => `<option>${escapeHtml(tag)}</option>`).join('')}</select></label>` : ''}
  </div>`;
}

export const filterEmpty = '<p class="empty-state" data-empty hidden>No results match these filters.</p><span class="sr-only" data-filter-status role="status"></span>';
