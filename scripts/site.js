import { profile, metrics, experience, education, certifications, awards } from '../content/profile.js';
import { integrations, tools, workflow, faqs, testimonials } from '../content/services.js';
import { projects } from '../content/projects.js';
import { servicePages } from '../content/service-pages.js';
import { architectures } from '../content/architecture.js';
import { architectureFlow } from './advanced.js';
import { relevantWork } from './contact.js';
import { action, escapeHtml as e, filterControls, filterEmpty, icon, section, slugify, sprite, tags } from './ui.js';

const socials = [
  ['GitHub', profile.links.GitHub, 'github'],
  ['LinkedIn', profile.links.LinkedIn, 'linkedin'],
  ['Email', `mailto:${profile.email}`, 'mail'],
];

const socialLinks = () => `<div class="social-links">${socials.map(([label, href, name]) =>
  `<a class="icon-button" href="${e(href)}" aria-label="${label}">${icon(name)}</a>`).join('')}</div>`;

const brand = `<a class="brand" href="/#home"><span class="brand-icon">${icon('code')}</span><span>${e(profile.name)}</span></a>`;
const bookingUrl = URL.canParse(profile.bookingUrl) && new URL(profile.bookingUrl).protocol === 'https:' ? profile.bookingUrl : '';
export const bookingLink = bookingUrl;

const navigation = [
  ['Case Studies', '/work/'], ['Services', '/services/'], ['Experience', '/#experience'], ['Insights', '/blog/'],
];

const jumpLauncher = `<button type="button" class="text-link jump-launcher" data-jump-launcher aria-haspopup="dialog" aria-controls="portfolio-jump" aria-keyshortcuts="Alt+Shift+K" hidden>Quick links</button>`;

function commandPalette() {
  const commands = [
    ['View Case Studies', '/work/'], ['Full-Stack Development', '/services/laravel-development/'],
    ['Payment Engineering', '/services/payment-gateway-integration/'], ['AI Lab', '/services/ai-integration/#workflow-router'],
    ['Trading Lab', '/labs/trading-market-data/'], ['Download CV', profile.resume],
    ['Contact', '/contact/'], ['GitHub', profile.links.GitHub], ['LinkedIn', profile.links.LinkedIn],
  ];
  return `<dialog id="portfolio-jump" class="card jump-dialog" aria-labelledby="jump-title">
    <div class="jump-heading"><h2 id="jump-title">Portfolio quick links</h2><button type="button" class="button button-outline" data-jump-close>Close</button></div>
    <div class="form-field"><label for="jump-search">Filter destinations</label><input id="jump-search" type="search" autofocus aria-describedby="jump-hint"></div>
    <p id="jump-hint">Open from anywhere with <kbd>Alt</kbd> + <kbd>Shift</kbd> + <kbd>K</kbd>.</p>
    <ul>${commands.map(([title, href]) => `<li><a href="${e(href)}"${href === profile.resume ? ' download' : ''}>${e(title)}</a></li>`).join('')}</ul>
    <p data-jump-empty role="status"></p>
  </dialog>`;
}

/** @param {string} content @param {{home?: boolean, path?: string, pageEvent?: string, analytics?: {ga4: string, vercel: boolean, vercelEvents: boolean} | null}} [options] */
export function layout(content, { home = false, path = '/', pageEvent = '', analytics = null } = {}) {
  const currentGroup = navigation.find(([, href]) => path.startsWith(href))?.[1];
  return `${sprite()}<a class="skip-link" href="#main">Skip to content</a>
  <header class="site-header">
    <div class="shell nav-shell">
      ${brand}
      <nav id="site-nav" aria-label="Main navigation">${navigation.map(([label, href]) => {
        const destination = home && href === '/work/' ? '/#projects' : href;
        return `<a href="${destination}"${href === currentGroup ? ` aria-current="${path === href ? 'page' : 'true'}"` : ''}${home && destination.startsWith('/#') ? ' data-section-link' : ''}>${label}</a>`;
      }).join('')}${jumpLauncher}</nav>
      <div class="nav-actions">
        <button type="button" class="icon-button theme-button" data-theme-toggle aria-label="Switch color theme" hidden>${icon('sun', 'sun-icon')}${icon('moon', 'moon-icon')}</button>
        ${action('/contact/', 'Hire Me', { primary: true, symbol: 'arrow', conversion: 'hire_me' })}
        <button type="button" class="icon-button menu-button" data-menu-toggle aria-controls="site-nav" aria-expanded="false" aria-label="Toggle navigation" hidden>${icon('menu')}</button>
      </div>
    </div>
  </header>
  <main id="main" tabindex="-1"${home ? ' class="homepage"' : ''}>${content}</main>
  <footer class="site-footer"><div class="shell">
    <div class="footer-top">${brand}<span>Full-Stack Development · Laravel · FinTech</span>${socialLinks()}</div>
    <div class="footer-bottom"><span>© ${new Date().getUTCFullYear()} ${e(profile.name)}</span><div><a href="/services/">Services</a><a href="/remote-work/">Remote Work</a><a href="/contact/">Contact</a><a href="/privacy/">Privacy</a><a href="${e(profile.links.Upwork)}">Upwork</a><a href="${e(profile.links.Fiverr)}">Fiverr</a><a href="#top" data-top>Back to top ${icon('up')}</a>${jumpLauncher}</div></div>
    ${analytics ? `<button type="button" class="button button-outline" data-analytics-preferences aria-expanded="false" aria-controls="analytics-settings" hidden>Analytics preferences</button>
    <div id="analytics-settings" class="card analytics-settings" data-analytics-settings hidden>
      <p>Optional analytics help measure visits and which links people use. <a href="/privacy/">Read the privacy notice</a>.</p>
      <div class="section-actions"><button type="button" class="button button-primary" data-analytics-allow>Allow optional analytics</button>
      <button type="button" class="button button-outline" data-analytics-decline>Decline optional analytics</button></div>
    </div><p data-analytics-status role="status" class="sr-only"></p>` : ''}
  </div></footer>
  <nav class="floating-actions" aria-label="Quick actions">
    <a class="icon-button back-top" href="#top" aria-label="Back to top" data-back-top hidden>${icon('up')}</a>
    <button type="button" class="icon-button assistant-launcher" data-assistant-launcher${home ? ' data-assistant-default' : ''} aria-label="Open Rao's AI Assistant" aria-haspopup="dialog" aria-expanded="false" hidden>${icon('message')}</button>
    <a class="icon-button whatsapp-link" href="${e(profile.links.WhatsApp)}" target="_blank" rel="noopener noreferrer" aria-label="Chat with ${e(profile.name)} on WhatsApp">${icon('whatsapp')}</a>
  </nav>
  <p class="assistant-launch-feedback" data-assistant-launch-feedback role="status" hidden>The assistant could not load. <a href="/contact/">Contact Rao</a> or try again.</p>
  ${commandPalette()}
  ${analytics ? `<script type="module" src="/assets/analytics.js" data-analytics data-vercel="${analytics.vercel}" data-vercel-events="${analytics.vercelEvents}" data-ga4="${e(analytics.ga4)}"${pageEvent ? ` data-page-event="${e(pageEvent)}"` : ''}></script>` : ''}`;
}

function hero() {
  return `<section id="home" class="hero" aria-labelledby="hero-title">
    <div class="shell hero-layout">
      <div class="hero-copy">
        <h1 id="hero-title" class="hero-headline">${e(profile.title)}<span class="hero-specialties"> — ${e(profile.specialties)}</span></h1>
        <p class="hero-description">${e(profile.description)}</p>
        <div class="hero-context">
          <p>${icon('pin')} ${e(profile.location)} · ${e(profile.timeZone)}</p>
          <p class="hero-availability${profile.available ? ' is-available' : ''}">${e(profile.available ? profile.availability : 'Limited availability')}</p>
        </div>
        <div class="hero-actions">
          ${action('#projects', 'View Case Studies', { primary: true, symbol: 'down', conversion: 'hero_case_studies_click' })}
          ${action('/contact/', 'Discuss a Project / Hire Me', { conversion: 'hire_me' })}
          <a class="text-link hero-cv" href="${e(profile.resume)}" download>${icon('download')} Download CV</a>
        </div>
      </div>
      <div class="hero-profile">
        <img src="${e(profile.portraitSmall)}" srcset="${e(profile.portraitSmall)} 420w, ${e(profile.portrait)} 720w" sizes="290px" alt="Portrait of ${e(profile.name)}" width="420" height="420" decoding="async">
      </div>
    </div></section>`;
}

function impact() {
  const visible = metrics.filter(metric => metric.approved && metric.showInImpact !== false && Number.isFinite(metric.value));
  if (!visible.length) return '';
  return `<section id="stats" class="impact" aria-labelledby="stats-title"><div class="shell">
    <h2 id="stats-title" class="sr-only">Production impact</h2>
    <dl class="impact-grid">${visible.map(({ label, detail, value, prefix = '', suffix = '' }) =>
      `<div class="impact-card"><dt>${e(label)}</dt><dd class="metric-value">${e(prefix)}${value.toLocaleString('en-US')}${e(suffix)}</dd><dd class="metric-detail">${e(detail)}</dd></div>`).join('')}</dl>
    <p class="impact-source">Figures from my <a href="${e(profile.resume)}">résumé</a>.</p>
  </div></section>`;
}

function featuredCaseStudies() {
  const cases = projects.filter(project => project.featured && ['cardeye', 'repairdesk'].includes(project.slug));
  return section('projects', '', 'Selected case studies', `<div class="grid cols-2 home-cases">${cases.map(project => {
    const path = `/work/${project.slug}/`;
    return `<article class="card home-case">
      <p class="category">${e(project.category)}</p>
      <h3><a href="${path}">${e(project.name)}</a></h3>
      <p>${e(project.summary)}</p>
      <p class="home-case-role">${e(project.role)}</p>
      <a class="text-link" href="${path}#contribution">Explore ${e(project.name)} contributions ${icon('arrow')}</a>
    </article>`;
  }).join('')}</div><div class="section-actions">${action('/work/', 'Browse all project work')}</div>`);
}

function expertise() {
  const groups = [
    ['browser', 'Full-stack product development', 'Vue.js interfaces and dashboards connected to Laravel APIs for SaaS and operations teams.'],
    ['code', 'Laravel & PHP engineering', 'REST APIs, MySQL query optimization, and Redis-backed jobs, with testing and production support.'],
    ['credit', 'FinTech & payment infrastructure', 'Provider and wallet integrations, webhooks, refunds, chargebacks, and identity verification.'],
  ];
  return section('expertise', '', 'Core expertise', `<div class="grid cols-3" id="tech-stack">${groups.map(([symbol, name, description]) =>
    `<article class="card"><span class="card-icon">${icon(symbol)}</span><h3>${e(name)}</h3><p>${e(description)}</p></article>`).join('')}</div>`);
}

function engagementOptions() {
  const cards = profile.available ? `<div class="grid cols-2">${profile.engagements.map(({ title, description, icon: symbol, type }) =>
    `<article class="card"><span class="card-icon">${icon(symbol)}</span><h3>${e(title)}</h3><p>${e(description)}</p>
      <a class="text-link" href="/contact/?service=${encodeURIComponent(type)}#contact">${type === 'Full-time role' ? 'Discuss a role' : 'Discuss a contract'} ${icon('arrow')}</a></article>`).join('')}</div>` : '';
  return section('services', '', 'Services & roles', `${cards}
    <div class="section-actions">${action('/services/', 'Explore services and business solutions')}</div>`);
}

function labs() {
  return section('labs', '', 'Labs', `<div class="grid cols-2">
    <article class="card" id="ai-automation-lab">
      <h3>AI &amp; Automation Lab</h3>
      <p>Prototype ideas for adding model APIs to Laravel workflows, including document processing and internal tools with output validation and human review.</p>
      <a class="text-link" href="/services/ai-integration/#workflow-router">Try the AI Workflow Router ${icon('arrow')}</a>
    </article>
    <article class="card" id="trading-market-data-lab">
      <h3>Trading &amp; Market-Data Engineering Lab</h3>
      <p>Explore synthetic quotes, paper orders, and an execution audit trail in a browser simulation.</p>
      <a class="text-link" href="/labs/trading-market-data/">Open the paper trading simulator ${icon('arrow')}</a>
    </article>
  </div>`);
}

function remoteExperience() {
  return section('experience', '', 'Experience & remote collaboration', `<div class="about-layout">
    <ul class="home-experience" role="list">${experience.map(({ title, company, date }) =>
      `<li><strong>${e(company)}</strong><span>${e(title)} · ${e(date)}</span></li>`).join('')}</ul>
    <div id="availability"><p>I work with product, QA, and operations teams across requirements, testing, releases, and handovers. For remote work, we can agree on overlap hours and written updates.</p>
      <a class="text-link" href="/work/#career">See experience and credentials ${icon('arrow')}</a>
      <a class="text-link" href="/remote-work/">See remote work and availability ${icon('arrow')}</a></div>
  </div>`);
}

function finalCallToAction() {
  return section('contact', '', 'Hiring for a role or planning a project?', `
    <p class="contact-intro">Share the role, product, or integration you’re working on and where you need help.</p>
    <div class="section-actions">${action('/contact/', 'Discuss a Project / Hire Me', { primary: true, conversion: 'hire_me' })}
      <a class="text-link" href="${e(profile.links.LinkedIn)}">${icon('linkedin')} Contact me on LinkedIn</a></div>`);
}

export function integrationList() {
  const cards = integrations.flatMap(([category, entries], group) => entries.map(([name, description, implementation, logo]) =>
    `<article class="card integration-card" data-filter-item data-category="${e(category)}" data-search-text="${e([name, category, description, implementation].join(' '))}">
      <div class="integration-mark group-${group}" aria-hidden="true">${logo ? `<img src="${e(logo)}" alt="" width="32" height="32" loading="lazy">` : e(name.split(/[. ]/).slice(0, 2).map(part => part[0]).join('').slice(0, 2) || name.slice(0, 2))}</div>
      <div><p class="category">${e(category)}</p><h3>${e(name)}</h3><p>${e(description)}</p></div><p class="integration-detail">${e(implementation)}</p>
    </article>`));
  return section('integrations', 'Third-party integrations', 'Connecting the platforms businesses use.', `<div data-filter>
    ${filterControls(integrations.map(([category]) => category), { search: 'Search integrations' })}
    <div class="grid cols-4">${cards.join('')}</div>${filterEmpty}</div>
    <p class="integration-reference"><a href="/work/sabre-flight-integration/">Sabre flight integration project</a><a href="/services/api-integration/">Third-party API integration services</a><a href="/work/#design-airline">Airline booking reference design ${icon('arrow')}</a></p>`);
}

function projectResults(project) {
  const results = project.metrics?.filter(metric => metric.approved) || [];
  return results.length ? `<dl class="project-results">${results.map(({ value, label }) =>
    `<div><dt>${e(label)}</dt><dd>${e(value)}</dd></div>`).join('')}</dl>` : '';
}

function projectMetricSource(project) {
  return `<p class="result-source">${e(project.metricsSource)}${project.metricsSourceUrl ?
    ` <a href="${e(project.metricsSourceUrl)}">${e(project.metricsSourceLabel)}</a>` : ''}</p>`;
}

function screenshotImage({ src, small, smallWidth, width, height, alt }, sizes) {
  const responsive = small && smallWidth ? ` srcset="${e(small)} ${smallWidth}w, ${e(src)} ${width}w" sizes="${sizes}"` : '';
  return `<img src="${e(src)}"${responsive} width="${width}" height="${height}" alt="${e(alt)}" loading="lazy" decoding="async">`;
}

function projectVisual(project) {
  if (project.screenshots?.length) {
    const image = project.screenshots[0];
    const sizes = project.slug === 'cardeye' ? '(max-width: 680px) 90vw, 620px' : '(max-width: 475px) 90vw, (max-width: 810px) 45vw, 390px';
    return `<figure class="project-preview"><div class="project-visual visual-screen">${screenshotImage(image, sizes)}</div>${image.illustrative ? '<figcaption>Illustrative preview</figcaption>' : ''}</figure>`;
  }
  return `<div class="project-visual visual-${project.icon}" aria-hidden="true"><div class="visual-track"><span>${icon('code')}</span><span>${icon(project.icon)}</span><span>${icon(project.featured ? 'check' : 'server')}</span></div></div>`;
}

function projectArchive() {
  const renderCards = (entries, heading) => entries.map(project => {
      const lead = project.slug === 'cardeye';
      const design = lead && architectures.find(item => item.id === project.architecture);
      return `<article class="card project-card${lead ? ' project-lead' : ''}" data-filter-item data-category="${e(project.category)}">
    ${lead ? '' : projectVisual(project)}<div class="project-content"><p class="category">${e(project.category)}${project.featured ? ' <span>· Featured</span>' : ''}</p>
    <${heading}><a href="/work/${project.slug}/">${e(project.name)}</a></${heading}><p>${e(project.summary)}</p>
    ${lead && project.role ? `<p><strong>My role</strong> ${e(project.role)}</p>` : ''}${tags(project.tags)}
    <a class="text-link" href="/work/${project.slug}/">${project.overviewOnly ? 'View project' : 'Read case study'} <span class="sr-only">${e(project.name)}</span>${icon('external')}</a></div>
    ${design ? `<div class="lead-project-overview">${project.screenshots?.length ? projectVisual(project) : ''}<p class="category">Illustrative payment flow</p>${architectureFlow(design)}${projectResults(project)}${projectMetricSource(project)}</div>` : ''}</article>`;
    }).join('');
  const group = (title, entries) => `<div class="project-group" data-filter-group>${title ? `<h3 class="project-group-heading">${e(title)}</h3>` : ''}<div class="grid cols-3">${renderCards(entries, title ? 'h4' : 'h3')}</div></div>`;
  return section('projects', '', 'Project directory', `<div id="gallery" data-filter>
    ${filterControls([...new Set(projects.map(project => project.category))])}
    ${group('', projects.filter(project => project.slug === 'cardeye'))}
    ${group('Recent projects', projects.filter(project => project.recent))}
    ${group('More case studies', projects.filter(project => project.slug !== 'cardeye' && !project.recent))}
    ${filterEmpty}</div>`, { intro: 'Start with CardEye for my payment engineering contributions and the employer’s reported platform results. The recent project overviews summarize scope and workflows.' });
}

function timeline() {
  return section('career', 'Work experience', 'Engineering in production', `<ol class="timeline" role="list">${experience.map(job => `<li>
    <article class="card timeline-card"><div><h3>${e(job.title)}</h3><p class="timeline-company">${e(job.company)}</p></div><span class="timeline-date">${e(job.date)}</span>
    <p>${e(job.description)}</p>${tags(job.tags)}</article></li>`).join('')}</ol>`);
}

function credentials() {
  return [
    section('education', 'Education', 'Computer science foundations.', `<article class="card credential"><span class="card-icon">${icon('education')}</span><div><h3>${e(education.degree)}</h3><p>${e(education.school)} · ${e(education.date)}</p></div></article>`),
    section('certifications', 'Professional development', 'Certifications.', `<div class="grid cols-4">${certifications.map(([title, issuer, link]) => `<article class="card"><h3>${e(title)}</h3><p>${e(issuer)}</p>${link ? `<a class="text-link" href="${e(link)}">View certificate <span class="sr-only">${e(title)}</span>${icon('external')}</a>` : ''}</article>`).join('')}</div>`),
    section('honors-awards', 'Recognition', 'Honors and awards.', `<div class="grid cols-4">${awards.map(([title, issuer, date, label]) => `<article class="card"><span class="card-icon">${icon('award')}</span><h3>${e(title)}</h3><p>${e(issuer)}</p><time class="category" datetime="${date}">${label}</time></article>`).join('')}</div>`),
  ].join('');
}

export function home() {
  return [hero(), impact(), featuredCaseStudies(), expertise(), engagementOptions(), labs(), remoteExperience(), finalCallToAction()].join('\n');
}

export function workIndex({ architecture, github }) {
  return `<div class="detail-page shell work-index-heading">
    ${breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Case studies' }])}
    <header class="detail-heading"><h1>Case studies &amp; project work</h1></header>
    ${relevantWork()}
  </div>${[projectArchive(), architecture, timeline(), credentials(), testimonialList(), github].join('\n')}`;
}

export function modernTools() {
  return section('tools', 'Engineering workflow', 'How I use AI and development tools.', `<div class="about-layout">
    <ol class="workflow" role="list">${workflow.map(([name, description], index) => `<li class="card workflow-stage"><span class="card-icon">${icon(['diagram', 'repeat', 'tools', 'check'][index] || 'spark')}</span><div><h3>${e(name)}</h3><p>${e(description)}</p></div></li>`).join('')}</ol>
    <dl class="card tool-list">${tools.map(([name, description]) => `<div><dt>${e(name)}</dt><dd>${e(description)}</dd></div>`).join('')}</dl></div>`);
}

function testimonialList() {
  const approved = testimonials.filter(item => item.approved && item.name && item.quote);
  return approved.length ? section('testimonials', 'Client testimonials', 'Recommendations.', `<div class="grid cols-3">${approved.map(item => `<figure class="card testimonial">
  <blockquote><p>${e(item.quote)}</p></blockquote><figcaption>${item.image ? `<img src="${e(item.image)}" width="48" height="48" loading="lazy" alt="">` : ''}<strong>${e(item.name)}</strong>
  <span>${e([item.title, item.company, item.country].filter(Boolean).join(' · '))}</span><span>${e([item.rating, item.platform].filter(Boolean).join(' · '))}</span>
  ${item.link ? `<a class="text-link" href="${e(item.link)}">Verify recommendation ${icon('external')}</a>` : ''}</figcaption></figure>`).join('')}</div>`) : '';
}

export function faq() {
  return section('faq', '', 'Frequently asked questions', `<div class="faq-list">${faqs.map(([question, answer]) => `<details><summary>${e(question)}${icon('plus')}</summary><p>${e(answer)}</p></details>`).join('')}</div>`);
}

export function breadcrumbs(items) {
  return `<nav class="breadcrumb" aria-label="Breadcrumb"><ol>${items.map(({ name, path }) => `<li>${path ? `<a href="${e(path)}">${e(name)}</a>` : `<span aria-current="page">${e(name)}</span>`}</li>`).join('')}</ol></nav>`;
}

function projectSection(id, heading, content) {
  return `<section id="${id}"><h2>${e(heading)}</h2>${content}</section>`;
}

function projectText(value) {
  return Array.isArray(value) ? `<ul>${value.map(item => `<li>${e(item)}</li>`).join('')}</ul>` : `<p>${e(value)}</p>`;
}

/** @param {{ title: string, steps: string[][], id?: string, description?: string }} architecture */
function projectArchitecture(architecture, description = architecture.description) {
  return `<div class="case-architecture">${projectText(description)}${architectureFlow(architecture)}
    ${architecture.id ? `<a class="text-link" href="/work/#design-${e(architecture.id)}">Explore the illustrative ${e(architecture.title.toLowerCase())} ${icon('arrow')}</a>` : ''}</div>`;
}

function fullCaseStudy(project, architecture, imagery) {
  const study = project.caseStudy;
  const diagram = architecture || study.diagram;
  const results = projectResults(project);
  return [
    projectSection('context', 'Context', projectText(project.solution)),
    projectSection('business-problem', 'Business problem', projectText(project.challenge)),
    projectSection('my-role', 'My role', projectText(project.role)),
    projectSection('contribution', 'My verified contributions', projectText(project.contributions)),
    projectSection('constraints', 'Constraints', projectText(study.constraints)),
    projectSection('architecture', 'Architecture', (diagram ? projectArchitecture(diagram, study.architecture)
      : projectText('The published scope describes application workflows. A deployment diagram is unpublished.')) + imagery),
    projectSection('data-api-flows', 'Data and API flows', projectText(study.flows)),
    projectSection('failure-handling', 'Failure handling', projectText(study.failures || 'Project-specific failure and recovery procedures are unpublished.')),
    projectSection('security-reliability', 'Security and reliability', projectText(study.security || study.constraints)),
    projectSection('testing', 'Testing', projectText(study.testing || 'Project-specific test cases and results are unpublished.')),
    projectSection('tradeoffs', 'Engineering decisions and tradeoffs', projectText(study.tradeoffs)),
    projectSection('outcome', 'Product outcome', projectText(project.outcome)),
    projectSection('metrics', 'Published metrics', results ? `<p>These figures describe the platform as a whole.</p>${results}` : projectText('No project-specific measurements are available for this case study.')),
    projectSection('metric-source', 'Metric source', results ? `${projectMetricSource(project)}${project.careerMetrics ?
      '<p>Résumé-reported engineering figures cover work at Developers Studio and are listed separately in <a href="/#stats">production impact</a>.</p>' : ''}` : projectText('No project-specific metric source is cited.')),
  ].join('\n');
}

export function workPage(project, architecture) {
  const blocks = [
    ['Project scope', project.overview], ['Business challenge', project.challenge], ['Solution', project.solution],
    ['Technical contributions', project.contributions], ['Key features', project.features],
    ['Technical challenges and solutions', project.technical], ['Business outcome', project.outcome],
  ];
  const links = [
    project.link && action(project.link, 'View live website', { symbol: 'external' }),
    project.reference && action(project.reference, 'View public project profile', { symbol: 'external' }),
    project.github && action(project.github, 'View GitHub repository', { symbol: 'github' }),
  ].filter(Boolean).join('');
  const [preview, ...otherImages] = project.screenshots ?? [];
  const matchingServices = servicePages.filter(service => service.projects.includes(project.slug));
  const relatedServices = matchingServices.length ? matchingServices.slice(0, 3) : servicePages.filter(service => service.slug === 'backend-development');
  const linkedProjects = new Set(matchingServices.flatMap(service => service.projects));
  const relatedProjects = project.caseStudy?.related
    ? project.caseStudy.related.map(slug => projects.find(candidate => candidate.slug === slug)).filter(Boolean)
    : projects.filter(candidate => candidate !== project && !candidate.overviewOnly && (candidate.category === project.category || linkedProjects.has(candidate.slug))).slice(0, 3);
  const servicesList = `<ul>${relatedServices.map(service => `<li><a href="/services/${e(service.slug)}/">${e(service.title)}</a></li>`).join('')}</ul>`;
  const projectImage = (image, className = '') => `<figure${className ? ` class="${className}"` : ''}><figcaption>${e(image.caption)}</figcaption><a href="${e(image.src)}">${screenshotImage(image, '(max-width: 760px) 90vw, 760px')}</a></figure>`;
  const study = !project.overviewOnly && project.caseStudy;
  const inquiry = study && study.inquiry;
  return `<article class="detail-page shell">
    ${breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Case studies', path: '/work/' }, { name: project.name }])}
    <header class="detail-heading"><p class="eyebrow">${e(project.category)}${project.overviewOnly ? ' · Project overview' : ''}</p><h1>${e(project.name)}</h1><p class="lead">${e(project.summary)}</p>
    ${study ? `<p class="project-role">${e(study.focus || project.role)}</p><a class="text-link" href="#contribution">Jump to my contributions ${icon('down')}</a>`
      : project.role ? `<p class="project-role"><strong>My role</strong> ${e(project.role)}</p>` : ''}
    ${links ? `<div class="section-actions">${links}</div>` : ''}</header>
    <div class="detail-layout work-layout"><div class="prose">
    ${!study && preview ? projectImage(preview, 'case-preview') : ''}
    ${study ? fullCaseStudy(project, architecture, (project.screenshots ?? []).map(image => projectImage(image)).join(''))
      : blocks.filter(([, value]) => value?.length).map(([title, value]) =>
      projectSection(slugify(title), title, projectText(value))).join('')}
    ${!study && architecture ? projectSection('architecture', 'Illustrative architecture reference', projectArchitecture(architecture)) : ''}
    ${!study && otherImages.length ? `<section><h2>More project imagery</h2>${otherImages.map(image => projectImage(image)).join('')}</section>` : ''}
    ${study ? projectSection('technologies', 'Technologies', tags(project.tags)) + projectSection('related-services', 'Related services', servicesList) : ''}
    </div><aside class="detail-aside">
    ${!study && project.tags?.length ? `<div class="card"><h2>Technologies</h2>${tags(project.tags)}</div>` : ''}
    ${study ? `<nav class="card" aria-label="On this page"><h2>On this page</h2><ul><li><a href="#contribution">My contributions</a></li><li><a href="#architecture">Architecture and flows</a></li><li><a href="#tradeoffs">Engineering decisions</a></li><li><a href="#outcome">Outcome and metrics</a></li></ul></nav>` : `<div class="card"><h2>Related services</h2>${servicesList}</div>`}
    ${relatedProjects.length ? `<div class="card"><h2>Related case studies</h2><ul>${relatedProjects.map(item => `<li><a href="/work/${e(item.slug)}/">${e(item.name)}</a>${item.caseStudy?.focus ? `<p>${e(item.caseStudy.focus)}</p>` : ''}</li>`).join('')}</ul></div>` : ''}
    </aside></div>
    <div class="section-actions">${action('/work/', 'Browse project work')}${inquiry
      ? action(`/contact/?service=${encodeURIComponent(inquiry.type)}#contact`, inquiry.label, { primary: true })
      : action('/contact/', 'Discuss a similar project', { primary: true })}</div>
  </article>`;
}
