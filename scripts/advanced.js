import { architectures } from '../content/architecture.js';
import { profile } from '../content/profile.js';
import { action, escapeHtml as e, icon, section } from './ui.js';

export function architectureFlow({ title, steps }) {
  return `<ol class="architecture-flow" role="list" aria-label="${e(title)} primary flow">${steps.map(([symbol, label], index) =>
    `<li><span>${icon(symbol)}${e(label)}</span>${index < steps.length - 1 ? icon('arrow', 'flow-arrow') : ''}</li>`).join('')}</ol>`;
}

export function architectureSection() {
  return section('architecture', 'System design & architecture', 'Architecture for the systems behind the product.', `<div class="architecture-list">
    ${architectures.map(({ id, title, icon: symbol, description, steps, supporting }, index) => `<details class="architecture-example" id="design-${id}"${index === 0 ? ' open' : ''}>
    <summary><span class="card-icon">${icon(symbol)}</span><span>${e(title)}</span>${icon('chevron', 'architecture-chevron')}</summary>
    <div class="architecture-body"><p>${e(description)}</p>
      ${architectureFlow({ title, steps })}
      <p class="architecture-support-title">Supporting systems</p>
      <dl class="architecture-support">${supporting.map(([nodeIcon, label, detail]) => `<div><dt>${icon(nodeIcon)}${e(label)}</dt><dd>${e(detail)}</dd></div>`).join('')}</dl>
    </div></details>`).join('')}</div>`, { intro: 'These illustrative reference designs explain system boundaries, failure handling, and data flow.' });
}

export function githubSection() {
  return section('github', 'GitHub & open source', 'Explore my public code.', `<div class="card github-profile">
    <span class="card-icon">${icon('github')}</span><div><h3>${e(profile.name)}</h3><p>@${e(profile.gitHubUser)}</p></div>
    <div class="github-profile-actions">${action(profile.links.GitHub, 'View GitHub Profile', { symbol: 'external' })}${action(`${profile.links.GitHub}?tab=packages`, 'Public packages', { symbol: 'external' })}</div>
  </div>
  <article class="card github-project"><div><h3>Portfolio website</h3><p>A static site with serverless endpoints for public GitHub data and inquiry handling.</p></div>
  <a class="text-link" href="${e(profile.links.GitHub)}/rao-nasir-portfolio">View source ${icon('external')}</a></article>
  <div data-github data-github-user="${e(profile.gitHubUser)}">
    <div class="grid cols-3 github-data" data-skeleton hidden aria-hidden="true"><span></span><span></span><span></span></div>
    <p class="github-status" role="status" data-github-status></p>
    <div class="github-data" data-github-content></div>
    <div class="github-fallback" data-github-fallback><a class="text-link" href="${e(profile.links.GitHub)}?tab=repositories">Browse public repositories ${icon('external')}</a></div>
  </div>`);
}
