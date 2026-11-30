import { profile } from '../content/profile.js';
import { projects } from '../content/projects.js';
import { servicePages } from '../content/service-pages.js';
import { contactForm } from './contact.js';
import { bookingLink, breadcrumbs } from './site.js';
import { action, escapeHtml as e } from './ui.js';

export const servicePath = service => `/services/${service.slug}/`;

const homeLink = { name: 'Home', path: '/' };
const servicesLink = { name: 'Development services', path: '/services/' };
const list = items => `<ul>${items.map(item => `<li>${item}</li>`).join('')}</ul>`;
const link = (path, label) => `<a href="${e(path)}">${e(label)}</a>`;
const consultation = bookingLink.startsWith('#') ? `/${bookingLink}` : bookingLink;

export function servicesIndex() {
  return `<div class="detail-page shell">
    ${breadcrumbs([homeLink, { name: servicesLink.name }])}
    <header class="detail-heading"><h1>Laravel, FinTech and backend development services</h1>
    <p class="lead">Find the engagement that fits your team. I work remotely from Lahore, Pakistan, and can agree on overlap hours for teams in the UK, Europe, North America, and other regions.</p></header>
    <div class="grid cols-3">${servicePages.map(service => `<article class="card service-card"><h2 class="card-title">${link(servicePath(service), service.title)}</h2><p>${e(service.description)}</p></article>`).join('')}</div>
    <div class="section-actions">${action('/contact/', 'Discuss Your Project', { primary: true })}</div>
  </div>`;
}

export function serviceDetail(service, articles) {
  const relatedProjects = service.projects.map(slug => projects.find(project => project.slug === slug)).filter(Boolean);
  const relatedArticles = service.articles.map(slug => articles.find(article => article.slug === slug)).filter(Boolean);
  return `<article class="detail-page shell">
    ${breadcrumbs([homeLink, servicesLink, { name: service.title }])}
    <header class="detail-heading"><p class="eyebrow">Development services</p><h1>${e(service.title)}</h1>
    <p class="lead">${e(service.description)}</p></header>
    <div class="detail-layout work-layout">
      <div class="prose"><section><h2>When to bring me in</h2><p>${e(service.need)}</p></section>
      <section><h2>How I approach the work</h2><p>${e(service.approach)}</p></section>
      <section><h2>What you receive</h2>${list(service.deliverables.map(e))}</section>
      <section><h2>How to assess the outcome</h2><p>${e(service.outcome)}</p></section></div>
      <aside class="detail-aside"><div class="card"><h2>Related project work</h2>${list(relatedProjects.map(project => link(`/work/${project.slug}/`, project.name)))}</div>
      <div class="card"><h2>Engineering articles</h2>${list(relatedArticles.map(article => link(article.path, article.title)))}</div></aside>
    </div>
    <div class="section-actions">${action(`/contact/?service=${encodeURIComponent(service.service)}#contact`, 'Discuss this service', { primary: true })}
    ${consultation ? action(consultation, 'Request a Consultation', { conversion: 'schedule_meeting' }) : ''}</div>
  </article>`;
}

export function contactPage() {
  return `<div class="detail-page shell" id="contact">
    ${breadcrumbs([homeLink, { name: 'Contact' }])}
    <header class="detail-heading"><h1>Contact Rao Nasir</h1><p class="lead">Discuss a Laravel integration, a performance issue, an upcoming product release, or a remote software engineering role.</p></header>
    <div class="contact-layout"><div class="prose"><h2>What to include</h2>
    <p>For a project, tell me which workflow needs to change, what the current system looks like, and when the work needs to be ready. For a role, share the stack, responsibilities, contract type, and required time-zone overlap.</p>
    <p>Email me at ${link(`mailto:${profile.email}`, profile.email)} or reach me on ${link(profile.links.LinkedIn, 'LinkedIn')}.</p>
    ${consultation ? `<div class="section-actions">${action(consultation, 'Schedule a consultation', { conversion: 'schedule_meeting' })}</div>` : ''}</div>
    ${contactForm()}</div>
  </div>`;
}

export function privacyPage() {
  return `<div class="detail-page shell">
    ${breadcrumbs([homeLink, { name: 'Privacy' }])}
    <header class="detail-heading"><h1>Portfolio privacy</h1><p class="lead">How this portfolio handles information you choose to share.</p></header>
    <div class="prose"><section><h2>Contact inquiries</h2><p>I use the name, email address, and project details you enter to review and respond to your inquiry. Inquiries may be stored in Google Sheets and sent by email through Resend, depending on the site configuration. A rate limiter uses keyed hashes of the submitting address and email to reduce spam.</p>
    <p>Please omit credentials, payment details, and confidential records. Contact me at ${link(`mailto:${profile.email}`, profile.email)} with questions about an inquiry or to request its removal.</p></section>
    <section><h2>Analytics and site preferences</h2><p>The site stores your color theme preference in your browser. If analytics are enabled, you can choose whether to allow measurement. The site records page activity and interactions such as clicks or a successful inquiry. Contact form values are excluded from analytics events.</p></section>
    <section><h2>Scheduling and external links</h2><p>The booking section loads Calendly as you approach it. Calendly handles the information you enter when scheduling. LinkedIn, GitHub, WhatsApp, and other external sites apply their own privacy practices.</p></section></div>
  </div>`;
}
