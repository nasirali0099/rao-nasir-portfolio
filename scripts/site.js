import { profile, metrics, experience, education, certifications, awards } from '../content/profile.js';
import { services, integrations, reasons, tools, workflow, faqs, testimonials } from '../content/services.js';
import { projects } from '../content/projects.js';
import { servicePages } from '../content/service-pages.js';
import { architectures } from '../content/architecture.js';
import { architectureFlow } from './advanced.js';
import { businessProblems } from './business-solutions.js';
import { action, escapeHtml as e, filterControls, filterEmpty, icon, section, sprite, tags } from './ui.js';

const socials = [
  ['GitHub', profile.links.GitHub, 'github'],
  ['LinkedIn', profile.links.LinkedIn, 'linkedin'],
  ['Email', `mailto:${profile.email}`, 'mail'],
];

const socialLinks = () => `<div class="social-links">${socials.map(([label, href, name]) =>
  `<a class="icon-button" href="${e(href)}" aria-label="${label}">${icon(name)}</a>`).join('')}</div>`;

const brand = `<a class="brand" href="/#home"><span class="brand-icon">${icon('code')}</span><span>${e(profile.name)}</span></a>`;
const resume = (label = 'Download CV') => action(profile.resume, label, { symbol: 'download', download: true });
const available = () => `<span class="availability ${profile.available ? 'is-available' : ''}"><span></span>${profile.available ? 'Open to remote work' : 'Limited availability'}</span>`;
const bookingUrl = URL.canParse(profile.bookingUrl) && new URL(profile.bookingUrl).protocol === 'https:' ? profile.bookingUrl : '';
const calendlyUrl = bookingUrl && new URL(bookingUrl).origin === 'https://calendly.com' ? bookingUrl : '';
export const bookingLink = calendlyUrl ? '#book-appointment' : bookingUrl;

const navigation = [
  ['About', '/#about'], ['Business Solutions', '/#business-problems'], ['Why Me', '/#why-work-with-me'],
  ['Services', '/#services'], ['Case Studies', '/#projects'],
  ['Architecture', '/#architecture'], ['Insights', '/blog/'],
];

/** @param {string} content @param {{home?: boolean, path?: string, analytics?: {ga4: string, vercel: boolean, vercelEvents: boolean} | null}} [options] */
export function layout(content, { home = false, path = '/', analytics = null } = {}) {
  const currentGroup = path.startsWith('/work/') ? '/#projects' : path.startsWith('/blog/') ? '/blog/' : path.startsWith('/services/') ? '/#services' : '';
  return `${sprite()}<a class="skip-link" href="#main">Skip to content</a>
  <header class="site-header">
    <div class="shell nav-shell">
      ${brand}
      <nav id="site-nav" aria-label="Main navigation">${navigation.map(([label, href]) =>
        `<a href="${href}"${href === currentGroup ? ` aria-current="${path === href ? 'page' : 'true'}"` : ''}${home && href.startsWith('/#') ? ' data-section-link' : ''}>${label}</a>`).join('')}</nav>
      <div class="nav-actions">
        <button type="button" class="icon-button theme-button" data-theme-toggle aria-label="Switch color theme" hidden>${icon('sun', 'sun-icon')}${icon('moon', 'moon-icon')}</button>
        ${action('/#contact', 'Hire Me', { primary: true, symbol: 'arrow', conversion: 'hire_me' })}
        <button type="button" class="icon-button menu-button" data-menu-toggle aria-controls="site-nav" aria-expanded="false" aria-label="Toggle navigation" hidden>${icon('menu')}</button>
      </div>
    </div>
  </header>
  <main id="main" tabindex="-1">${content}</main>
  <footer class="site-footer"><div class="shell">
    <div class="footer-top">${brand}<span>Backend Engineering · FinTech · SaaS</span>${socialLinks()}</div>
    <div class="footer-bottom"><span>© ${new Date().getUTCFullYear()} ${e(profile.name)}</span><div><a href="/services/">Services</a><a href="/contact/">Contact</a><a href="/privacy/">Privacy</a><a href="${e(profile.links.Upwork)}">Upwork</a><a href="${e(profile.links.Fiverr)}">Fiverr</a><a href="#top" data-top>Back to top ${icon('up')}</a></div></div>
    ${analytics ? `<button type="button" class="button button-outline" data-analytics-preferences aria-expanded="false" aria-controls="analytics-settings" hidden>Analytics preferences</button>
    <div id="analytics-settings" class="card analytics-settings" data-analytics-settings hidden>
      <p>Optional analytics help measure visits and which links people use. <a href="/privacy/">Read the privacy notice</a>.</p>
      <div class="section-actions"><button type="button" class="button button-primary" data-analytics-allow>Allow optional analytics</button>
      <button type="button" class="button button-outline" data-analytics-decline>Decline optional analytics</button></div>
    </div><p data-analytics-status role="status" class="sr-only"></p>` : ''}
  </div></footer>
  <nav class="floating-actions" aria-label="Quick actions">
    <a class="icon-button back-top" href="#top" aria-label="Back to top" data-back-top hidden>${icon('up')}</a>
    <a class="icon-button whatsapp-link" href="${e(profile.links.WhatsApp)}" target="_blank" rel="noopener noreferrer" aria-label="Chat with ${e(profile.name)} on WhatsApp">${icon('whatsapp')}</a>
  </nav>
  ${analytics ? `<script type="module" src="/assets/analytics.js" data-analytics data-vercel="${analytics.vercel}" data-vercel-events="${analytics.vercelEvents}" data-ga4="${e(analytics.ga4)}"></script>` : ''}`;
}

function hero() {
  const heroMetrics = metrics.filter(metric => metric.approved && metric.heroLabel);
  return `<section id="home" class="hero" aria-labelledby="hero-title">
  <div class="shell hero-layout">
    <div class="hero-copy">
      <h1 id="hero-title" class="eyebrow hero-title-label"><span></span>${e(profile.title)}</h1>
      <p class="hero-headline">${e(profile.headline[0])} <em>${e(profile.headline[1])}</em></p>
      <p class="hero-description">${e(profile.description)}</p>
      <div class="hero-actions">${action('#projects', 'Explore My Work', { primary: true, symbol: 'down' })}${resume()}</div>
      <div class="hero-secondary"><a class="text-link" href="#contact">Discuss Your Project ${icon('arrow')}</a>${socialLinks()}</div>
    </div>
    <div class="hero-profile">
      <div class="portrait-frame">
        <img src="${profile.portrait}" srcset="${profile.portraitSmall} 420w, ${profile.portrait} 720w" sizes="(max-width: 680px) min(420px, calc(100vw - 34px)), 430px" alt="Portrait of Rao Nasir" width="720" height="720" fetchpriority="high">
      </div>
      <div class="portrait-caption"><div><strong>${e(profile.name)}</strong><span>${icon('pin')}${e(profile.location)} · ${e(profile.timeZone)}</span></div>${available()}</div>
      <div class="portrait-meta"><span class="hero-skill" data-hero-skills="${e(JSON.stringify(profile.keywords))}">${icon('code')}<span data-keyword>${e(profile.keywords[0])}</span></span>
      ${heroMetrics.map(metric => `<span class="hero-tenure">${icon(metric.icon)} ${metric.value}${e(metric.suffix)} ${e(metric.heroLabel)}</span>`).join('')}</div>
    </div>
  </div></section>`;
}

function impact() {
  const visible = metrics.filter(metric => metric.approved && metric.showInImpact !== false && Number.isFinite(metric.value));
  return visible.length ? section('stats', 'Career achievements & impact', 'Production scale and performance', `
    <dl class="metrics impact-grid">${visible.map(({ icon: symbol = 'star', label, detail, value, prefix = '', suffix = '', rangeStart }) =>
      `<div class="card metric impact-card"><dt>${icon(symbol)}<span>${e(label)}</span></dt><dd><span class="sr-only">${e(prefix)}${value.toLocaleString('en-US')}${e(suffix)}</span><span aria-hidden="true">${e(prefix)}<span${rangeStart ? '' : ` data-count="${value}"`}>${value.toLocaleString('en-US')}</span>${e(suffix)}</span></dd><dd class="metric-detail">${e(detail)}</dd></div>`).join('')}</dl>
    <p class="impact-source">Source: my <a href="${e(profile.resume)}">resume</a>. Transaction figures describe the payment services I helped support.</p>`, { className: 'impact' }) : '';
}

function about() {
  return section('about', 'About me', 'From design decisions to production support', `<div class="about-layout">
    <div><p class="lead">I’m Rao Nasir, a senior software engineer specializing in Laravel, backend systems, and FinTech.</p>
    <p>At Developers Studio, I worked on provider and wallet integrations, payment operations, identity verification, and API performance. At RepairDesk, I designed database schemas and APIs for workflows that repair stores use every day.</p>
    <p>I work with product, QA, and operations teams to define requirements, make decisions about API and data design, test failure paths, and support releases.</p>
    <a href="#experience" class="text-link">See my work experience ${icon('arrow')}</a></div>
    <aside class="card about-card"><span class="card-icon">${icon('globe')}</span><h3>Working with remote teams</h3><p>I’m based in Lahore, Pakistan (UTC+5). We can agree on overlap hours, written updates, and how to handle decisions and handovers across time zones.</p><a href="#availability" class="text-link">See availability ${icon('arrow')}</a></aside>
  </div>`);
}

function expertise() {
  /** @type {[string, string, string[]][]} */
  const groups = [
    ['code', 'Backend & APIs', ['PHP', 'Laravel', 'Yii2', 'REST APIs', 'OAuth 2.0', 'JWT', 'Eloquent']],
    ['credit', 'Payments & Risk', ['Payment gateways', 'PSP integrations', 'Webhooks', 'KYC / KYB', 'Transaction monitoring']],
    ['database', 'Data & Performance', ['MySQL', 'MariaDB', 'SingleStore', 'Redis', 'SQL', 'Migrations']],
    ['browser', 'Frontend Engineering', ['Vue.js', 'Blade', 'JavaScript', 'Bootstrap', 'Vuetify', 'jQuery']],
    ['check', 'Testing & Delivery', ['PHPUnit', 'Postman', 'Git', 'GitHub', 'Composer', 'CI/CD fundamentals']],
    ['server', 'Infrastructure & Operations', ['Laravel Horizon', 'Telescope', 'Laravel Forge', 'Linux', 'AWS fundamentals', 'Google Cloud fundamentals']],
  ];
  return section('expertise', 'Technical expertise', 'A stack built around Laravel.', `<div class="grid cols-3" id="tech-stack">${groups.map(([symbol, name, stack]) =>
    `<article class="card"><span class="card-icon">${icon(symbol)}</span><h3>${e(name)}</h3>${tags(stack)}</article>`).join('')}</div>`);
}

function serviceList() {
  const names = ['Payment Gateway Integration', 'Laravel Application Development', 'SaaS Product Development', 'Third-Party API Integration', 'Database Optimization', 'Legacy Application Modernization'];
  const selected = names.map(name => services.find(service => service[1] === name)).filter(Boolean);
  const cards = items => items.map(([symbol, title, description, deliverables, benefit, stack]) =>
    `<article class="card service-card"><span class="card-icon">${icon(symbol)}</span><h3>${e(title)}</h3><p>${e(description)}</p>
    <ul class="deliverables" role="list">${deliverables.map(item => `<li>${icon('check')}${e(item)}</li>`).join('')}</ul><p class="benefit">${e(benefit)}</p>${tags(stack)}
    ${servicePages.some(service => service.service === title) ? `<a class="text-link" href="/services/${e(servicePages.find(service => service.service === title).slug)}/">Explore ${e(title.toLowerCase())} ${icon('arrow')}</a>` : ''}
    <a class="text-link" href="#contact" data-project-type="${e(title)}">Discuss this service <span class="sr-only">${e(title)}</span>${icon('arrow')}</a></article>`).join('');
  return section('services', 'Professional services', 'What I can build for your team.', `<div class="grid cols-3">${cards(selected)}</div>
  <details class="service-more"><summary>Explore all ${services.length} services ${icon('chevron')}</summary><div class="grid cols-3">${cards(services.filter(service => !selected.includes(service)))}</div></details>
  <div class="section-actions">${action('/services/', 'Compare development services')}</div>`,
  { intro: 'Bring me in for a Laravel build, a payment or API integration, or an existing system that needs to run faster and be easier to support.' });
}

function integrationList() {
  const cards = integrations.flatMap(([category, entries], group) => entries.map(([name, description, implementation, logo]) =>
    `<article class="card integration-card" data-filter-item data-category="${e(category)}" data-search-text="${e([name, category, description, implementation].join(' '))}">
      <div class="integration-mark group-${group}" aria-hidden="true">${logo ? `<img src="${e(logo)}" alt="" width="32" height="32" loading="lazy">` : e(name.split(/[. ]/).slice(0, 2).map(part => part[0]).join('').slice(0, 2) || name.slice(0, 2))}</div>
      <div><p class="category">${e(category)}</p><h3>${e(name)}</h3><p>${e(description)}</p></div><p class="integration-detail">${e(implementation)}</p>
    </article>`));
  return section('integrations', 'Third-party integrations', 'Connecting the platforms businesses use.', `<div data-filter>
    ${filterControls(integrations.map(([category]) => category), { search: 'Search integrations' })}
    <div class="grid cols-4">${cards.join('')}</div>${filterEmpty}</div>
    <p class="integration-reference"><a href="/work/sabre-flight-integration/">Sabre flight integration project</a><a href="/services/api-integration/">Third-party API integration services</a><a href="#design-airline">Airline booking reference design ${icon('arrow')}</a></p>`);
}

function projectResults(project) {
  const results = project.metrics?.filter(metric => metric.approved) || [];
  return results.length ? `<dl class="project-results">${results.map(({ value, label }) =>
    `<div><dt>${e(label)}</dt><dd>${e(value)}</dd></div>`).join('')}</dl><p class="result-source">${e(project.metricsSource)}${project.reference ? ` <a href="${e(project.reference)}">Source</a>` : ''}</p>` : '';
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

function selectedProjects() {
  const renderCards = entries => entries.map(project => {
      const lead = project.slug === 'cardeye';
      const design = lead && architectures.find(item => item.id === project.architecture);
      return `<article class="card project-card${lead ? ' project-lead' : ''}" data-filter-item data-category="${e(project.category)}">
    ${lead ? '' : projectVisual(project)}<div class="project-content"><p class="category">${e(project.category)}${project.featured ? ' <span>· Featured</span>' : ''}</p>
    <h3><a href="/work/${project.slug}/">${e(project.name)}</a></h3><p>${e(project.summary)}</p>
    ${lead && project.role ? `<p><strong>My role</strong> ${e(project.role)}</p>` : ''}${tags(project.tags)}
    <a class="text-link" href="/work/${project.slug}/">${project.overviewOnly ? 'View project' : 'Read case study'} <span class="sr-only">${e(project.name)}</span>${icon('external')}</a></div>
    ${design ? `<div class="lead-project-overview">${project.screenshots?.length ? projectVisual(project) : ''}<p class="category">Illustrative payment flow</p>${architectureFlow(design)}${projectResults(project)}</div>` : ''}</article>`;
    }).join('');
  const group = (title, entries) => `<div class="project-group" data-filter-group>${title ? `<h3 class="project-group-heading">${e(title)}</h3>` : ''}<div class="grid cols-3">${renderCards(entries)}</div></div>`;
  return section('projects', 'Selected work', 'Projects and case studies.', `<div id="gallery" data-filter>
    ${filterControls([...new Set(projects.map(project => project.category))])}
    ${group('', projects.filter(project => project.slug === 'cardeye'))}
    ${group('Recent projects', projects.filter(project => project.recent))}
    ${group('More case studies', projects.filter(project => project.slug !== 'cardeye' && !project.recent))}
    ${filterEmpty}</div>`, { intro: 'Start with CardEye for my payment engineering contributions and the employer’s reported platform results. The recent project overviews summarize scope and workflows.' });
}

function timeline() {
  return section('experience', 'Work experience', 'Backend engineering in production', `<ol class="timeline" role="list">${experience.map(job => `<li>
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

export function home({ architecture, github, blog, contactForm }) {
  return [
    hero(), impact(), about(), businessProblems(bookingLink), whyWork(), serviceList(), expertise(), integrationList(),
    selectedProjects(), architecture, timeline(), github,
    modernTools(), testimonialList(), credentials(), blog, workAvailability(), faq(), contact(contactForm),
  ].join('\n');
}

function modernTools() {
  return section('tools', 'Engineering workflow', 'How I use AI and development tools.', `<div class="about-layout">
    <ol class="workflow" role="list">${workflow.map(([name, description], index) => `<li class="card workflow-stage"><span class="card-icon">${icon(['diagram', 'repeat', 'tools', 'check'][index] || 'spark')}</span><div><h3>${e(name)}</h3><p>${e(description)}</p></div></li>`).join('')}</ol>
    <dl class="card tool-list">${tools.map(([name, description]) => `<div><dt>${e(name)}</dt><dd>${e(description)}</dd></div>`).join('')}</dl></div>`);
}

function whyWork() {
  const cards = reasons.map(({ symbol, title, description }) => `
    <article class="card business-card" data-scroll-reveal>
      <span class="card-icon">${icon(symbol)}</span><h3>${e(title)}</h3><p>${e(description)}</p>
    </article>`).join('');
  return section('why-work-with-me', 'Collaboration', 'Why Work With Me?', `<div class="grid business-card-grid">${cards}</div>
    <div class="section-actions">${action('#contact', "Let's Discuss Your Project", { primary: true })}</div>`);
}

function testimonialList() {
  const approved = testimonials.filter(item => item.approved && item.name && item.quote);
  return approved.length ? section('testimonials', 'Client testimonials', 'Recommendations.', `<div class="grid cols-3">${approved.map(item => `<figure class="card testimonial">
  <blockquote><p>${e(item.quote)}</p></blockquote><figcaption>${item.image ? `<img src="${e(item.image)}" width="48" height="48" loading="lazy" alt="">` : ''}<strong>${e(item.name)}</strong>
  <span>${e([item.title, item.company, item.country].filter(Boolean).join(' · '))}</span><span>${e([item.rating, item.platform].filter(Boolean).join(' · '))}</span>
  ${item.link ? `<a class="text-link" href="${e(item.link)}">Verify recommendation ${icon('external')}</a>` : ''}</figcaption></figure>`).join('')}</div>`) : '';
}

function workAvailability() {
  return section('availability', 'Availability', 'Work together across time zones.', `<div class="card availability-card">
    <div>${available()}<p class="lead">${e(profile.location)} · ${e(profile.timeZone)}</p>
    <p>Open to remote engineering roles and client engagements. We can agree on overlap hours and how to share progress across time zones.</p>
    <div class="section-actions">${action('#contact', 'Hire Me', { primary: true })}${resume('Download Resume')}
    ${bookingLink ? action(bookingLink, 'Schedule a Meeting', { symbol: calendlyUrl ? 'down' : 'external' }) : ''}</div>${socialLinks()}</div>
    ${profile.available ? `<ul class="engagements" role="list">${profile.engagements.map(({ title, description, icon: symbol, type }) => `<li>${icon(symbol)}<div><h3>${e(title)}</h3><p>${e(description)}</p><a class="text-link" href="#contact"${type ? ` data-project-type="${e(type)}"` : ''}>Get in touch <span class="sr-only">about ${e(title)}</span>${icon('arrow')}</a></div></li>`).join('')}</ul>` : ''}
    <div class="availability-references"><h3>Professional profiles</h3><div>${[['Upwork', 'View Upwork profile'], ['Fiverr', 'View Fiverr profile'], ['LinkedIn', 'View LinkedIn profile']].map(([platform, label]) => `<a class="text-link" href="${e(profile.links[platform])}">${label} ${icon('external')}</a>`).join('')}</div></div>
  </div>`);
}

function faq() {
  return section('faq', 'Frequently asked questions', 'Before we get started.', `<div class="faq-list">${faqs.map(([question, answer]) => `<details><summary>${e(question)}${icon('plus')}</summary><p>${e(answer)}</p></details>`).join('')}</div>`);
}

function contact(form) {
  return section('contact', 'Contact & hire me', 'Tell me what you need help with', `<div class="contact-layout">
    <div class="contact-intro"><p class="lead">Hiring for a role or planning a project?</p>
    <p>For a role, share the team’s stack, scope, and time-zone overlap. For a project, share the workflow you want to improve, your current system, and any deadline.</p>
    <ul class="contact-links" role="list">
      <li><a href="mailto:${e(profile.email)}">${icon('mail')}${e(profile.email)}</a></li>
      <li><a href="${e(profile.links.LinkedIn)}">${icon('linkedin')}LinkedIn</a></li>
      <li><a href="${e(profile.links.GitHub)}">${icon('github')}GitHub</a></li>
      <li><a href="tel:${e(profile.phone)}">${icon('phone')}Call</a> <a href="${e(profile.links.WhatsApp)}">${icon('whatsapp')}WhatsApp</a></li>
    </ul>${calendlyUrl ? `<div class="section-actions">${action(bookingLink, 'Book an Appointment', { symbol: 'down' })}</div>` : ''}</div>${form}</div>
    ${calendlyUrl ? `<section id="book-appointment" class="booking" aria-labelledby="booking-title">
      <div class="booking-heading">
        <div><h3 id="booking-title">Book an Appointment</h3><p>Use a 30-minute consultation to discuss the problem, constraints, and what to prioritize first.</p></div>
        ${action(calendlyUrl, 'Open Calendly', { symbol: 'external' })}
      </div>
      <div class="calendly-inline-widget booking-frame" data-auto-load="false" data-url="${e(calendlyUrl)}" hidden></div>
    </section>` : ''}`);
}

export function breadcrumbs(items) {
  return `<nav class="breadcrumb" aria-label="Breadcrumb"><ol>${items.map(({ name, path }) => `<li>${path ? `<a href="${e(path)}">${e(name)}</a>` : `<span aria-current="page">${e(name)}</span>`}</li>`).join('')}</ol></nav>`;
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
  const relatedProjects = projects.filter(candidate => candidate !== project && (candidate.category === project.category || linkedProjects.has(candidate.slug))).slice(0, 3);
  const projectImage = (image, className = '') => `<figure${className ? ` class="${className}"` : ''}><figcaption>${e(image.caption)}</figcaption><a href="${e(image.src)}">${screenshotImage(image, '(max-width: 760px) 90vw, 760px')}</a></figure>`;
  return `<article class="detail-page shell">
    ${breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Case studies', path: '/#projects' }, { name: project.name }])}
    <header class="detail-heading"><p class="eyebrow">${e(project.category)}${project.overviewOnly ? ' · Project overview' : ''}</p><h1>${e(project.name)}</h1><p class="lead">${e(project.summary)}</p>
    ${project.role ? `<p class="project-role"><strong>My role</strong> ${e(project.role)}</p>` : ''}
    ${links ? `<div class="section-actions">${links}</div>` : ''}</header>
    <div class="detail-layout work-layout"><div class="prose">
    ${preview ? projectImage(preview, 'case-preview') : ''}
    ${blocks.filter(([, value]) => value?.length).map(([title, value]) => `<section><h2>${e(title)}</h2>${Array.isArray(value)
      ? `<ul>${value.map(item => `<li>${e(item)}</li>`).join('')}</ul>` : `<p>${e(value)}</p>`}</section>`).join('')}
    ${project.metrics?.some(metric => metric.approved) ? `<section class="card case-results"><h2>Measured platform results</h2>${projectResults(project)}</section>` : ''}
    ${architecture ? `<section class="case-architecture"><h2>Architecture reference</h2><p>${e(architecture.description)}</p>${architectureFlow(architecture)}<a class="text-link" href="/#design-${e(architecture.id)}">Explore supporting systems ${icon('arrow')}</a></section>` : ''}
    ${otherImages.length ? `<section><h2>More project imagery</h2>${otherImages.map(image => projectImage(image)).join('')}</section>` : ''}
    </div><aside class="detail-aside">
    ${project.tags?.length ? `<div class="card"><h2>Technologies</h2>${tags(project.tags)}</div>` : ''}
    <div class="card"><h2>Related services</h2><ul>${relatedServices.map(service => `<li><a href="/services/${e(service.slug)}/">${e(service.title)}</a></li>`).join('')}</ul></div>
    ${relatedProjects.length ? `<div class="card"><h2>Related projects</h2><ul>${relatedProjects.map(item => `<li><a href="/work/${e(item.slug)}/">${e(item.name)}</a></li>`).join('')}</ul></div>` : ''}
    </aside></div>
    <div class="section-actions">${action('/#projects', 'All case studies', { symbol: 'arrow' })}${action('/#contact', 'Discuss a similar project', { primary: true })}</div>
  </article>`;
}
