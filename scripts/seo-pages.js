import { profile } from '../content/profile.js';
import { projects } from '../content/projects.js';
import { servicePages } from '../content/service-pages.js';
import { contactForm, projectBrief, relevantWork } from './contact.js';
import { bookingLink, breadcrumbs, faq, integrationList, modernTools } from './site.js';
import { businessProblems } from './business-solutions.js';
import { maxSampleLength, workflows } from '../assets/workflow-router.js';
import { instruments } from '../assets/paper-market.js';
import { action, escapeHtml as e } from './ui.js';

export const servicePath = service => `/services/${service.slug}/`;

export const remoteWork = {
  path: '/remote-work/',
  title: 'Remote Work and Availability',
  description: 'Work with Rao Nasir remotely from Lahore, Pakistan (UTC+5). Discuss time-zone overlap, collaboration, and full-time, contract, or freelance engagements.',
};

export const tradingLab = {
  path: '/labs/trading-market-data/',
  title: 'Trading & Market-Data Engineering Lab',
  description: 'Try a synthetic market-data dashboard and paper-trading application with simulated order execution, position tracking, and a local audit trail.',
};

const homeLink = { name: 'Home', path: '/' };
const servicesLink = { name: 'Development services', path: '/services/' };
const list = items => `<ul>${items.map(item => `<li>${item}</li>`).join('')}</ul>`;
const link = (path, label) => `<a href="${e(path)}">${e(label)}</a>`;

export function servicesIndex() {
  return `<div class="detail-page shell">
    ${breadcrumbs([homeLink, { name: servicesLink.name }])}
    <header class="detail-heading"><h1>Laravel, full-stack and FinTech development services</h1>
    <p class="lead">Compare services for building a product, integrating payment providers, or improving an existing application. See how I work remotely and plan time-zone overlap on the ${link(remoteWork.path, 'remote work and availability page')}.</p></header>
    <div class="grid cols-3">${servicePages.map(service => `<article class="card service-card"><h2 class="card-title">${link(servicePath(service), service.title)}</h2><p>${e(service.description)}</p></article>`).join('')}</div>
    <div class="section-actions">${action('/contact/', 'Discuss Your Project', { primary: true })}</div>
  </div>${businessProblems(bookingLink)}${integrationList()}${modernTools()}${faq()}`;
}

function workflowRouter() {
  return `<section id="workflow-router" class="router-demo" aria-labelledby="workflow-router-title">
    <h2 id="workflow-router-title">AI Workflow Router</h2>
    <p>Portfolio demo — deterministic mode.</p>
    <p>Use fictional examples. The router reads labeled lines and shows how rules can validate and route a draft. The sample stays in this browser tab.</p>
    <form class="card router-form" data-workflow-router autocomplete="off" novalidate>
      <fieldset disabled>
        <legend class="sr-only">Workflow input</legend>
        <div class="form-field">
          <label for="router-workflow">Workflow</label>
          <select id="router-workflow" aria-describedby="router-status">
            ${workflows.map(({ id, label }) => `<option value="${e(id)}">${e(label)}</option>`).join('')}
          </select>
        </div>
        <div class="form-field">
          <label for="router-sample">Sample text</label>
          <p id="router-help">Put one field on each line using the format below. Limit ${maxSampleLength.toLocaleString('en-US')} characters.</p>
          <pre id="router-example" data-router-example>${e(workflows[0].example)}</pre>
          <textarea id="router-sample" rows="4" aria-describedby="router-help router-example router-status" required maxlength="${maxSampleLength}"></textarea>
        </div>
        <div class="section-actions">
          <button class="button button-primary" type="submit">Route sample</button>
          <button class="button button-outline" type="button" data-use-example>Use example</button>
        </div>
      </fieldset>
      <noscript><p>Enable JavaScript to run the local demo.</p></noscript>
      <p role="status" id="router-status" data-router-status></p>
      <section class="router-result" aria-labelledby="router-result-title" data-router-result hidden>
        <h3 id="router-result-title">Routing result</h3>
        <dl>
          <dt>Category</dt><dd data-router-category></dd>
          <dt>Extracted fields</dt><dd><pre data-router-fields></pre></dd>
          <dt>Recommended next action</dt><dd data-router-action></dd>
          <dt>Validation status</dt><dd data-router-validation></dd>
          <dt>Human review required</dt><dd data-router-review></dd>
        </dl>
        <p data-router-issues></p>
      </section>
    </form>
  </section>`;
}

export function serviceDetail(service, articles) {
  const relatedProjects = service.projects.map(slug => projects.find(project => project.slug === slug)).filter(Boolean);
  const relatedArticles = service.articles.map(slug => articles.find(article => article.slug === slug)).filter(Boolean);
  const aiIntegration = service.slug === 'ai-integration';
  return `<article class="detail-page shell">
    ${breadcrumbs([homeLink, servicesLink, { name: service.title }])}
    <header class="detail-heading"><p class="eyebrow">${e(service.label || 'Development services')}</p><h1>${e(service.title)}</h1>
    <p class="lead">${e(service.description)}</p>${aiIntegration ? '<a class="text-link" href="#workflow-router">Try the local workflow demo</a>' : ''}</header>
    <div class="detail-layout work-layout">
      <div class="prose"><section><h2>When to bring me in</h2><p>${e(service.need)}</p></section>
      <section><h2>How I approach the work</h2><p>${e(service.approach)}</p></section>
      <section><h2>What you receive</h2>${list(service.deliverables.map(e))}</section>
      <section><h2>How to assess the outcome</h2><p>${e(service.outcome)}</p></section></div>
      <aside class="detail-aside">${relatedProjects.length ? `<div class="card"><h2>Related project work</h2>${list(relatedProjects.map(project =>
        project.caseStudy?.focus ? `${link(`/work/${project.slug}/#contribution`, `${project.name} case study`)}<p>${e(project.caseStudy.focus)}</p>`
          : link(`/work/${project.slug}/`, project.name)))}</div>` : ''}
      <div class="card"><h2>Engineering articles</h2>${list(relatedArticles.map(article => link(article.path, article.title)))}</div></aside>
    </div>
    ${aiIntegration ? workflowRouter() : ''}
    <div class="section-actions">${action(`/contact/?service=${encodeURIComponent(service.service)}#contact`, aiIntegration ? 'Discuss an AI integration project' : 'Discuss this service', { primary: true })}
    ${bookingLink ? action(bookingLink, 'Request a Consultation', { conversion: 'schedule_meeting' }) : ''}</div>
  </article>`;
}

export function remoteWorkPage() {
  return `<article class="detail-page shell">
    ${breadcrumbs([homeLink, { name: remoteWork.title }])}
    <header class="detail-heading"><h1>${e(remoteWork.title)}</h1>
    <p class="lead">I work remotely from ${e(profile.location)} (${e(profile.timeZone)}). ${e(profile.available ? profile.availability : 'I currently have limited availability.')}</p></header>
    <div class="detail-layout work-layout"><div class="prose">
      <section><h2>Time-zone overlap</h2><p>For teams in the US, Canada, the UK, the EU, Australia, the UAE, and elsewhere, I start by asking which hours need to overlap for planning, reviews, and releases. Share those hours in your local time zone, including any daylight-saving changes, so we can agree on a sustainable schedule.</p></section>
      <section><h2>How I collaborate remotely</h2><p>I keep scope, decisions, and handovers in writing. I share progress and blockers in the team’s issue tracker, keep pull requests focused, and document release checks and follow-up work with product, QA, and operations.</p></section>
      <section><h2>Engagement options</h2>${list([
        ...profile.engagements.map(({ title, description, type }) => `${link(`/contact/?service=${encodeURIComponent(type)}#contact`, title)}. ${e(description)}`),
        `For a scoped freelance project, see my profiles on ${link(profile.links.Upwork, 'Upwork')} and ${link(profile.links.Fiverr, 'Fiverr')}.`,
      ])}</section>
    </div><aside class="detail-aside"><div class="card"><h2>Project examples</h2>${list([
      link('/work/cardeye/', 'CardEye payment gateway case study'), link('/work/repairdesk/', 'RepairDesk SaaS case study'),
      link('/services/laravel-development/', 'Full-stack Laravel and Vue.js development'),
    ])}</div></aside></div>
    <div class="section-actions">${action('/contact/', 'Discuss a remote role or project', { primary: true })}${action(profile.resume, 'Download CV', { download: true, symbol: 'download' })}</div>
  </article>`;
}

function paperSimulator() {
  return `<section id="paper-simulator" class="paper-lab" data-trading-lab aria-labelledby="paper-title">
    <h2 id="paper-title">Paper trading simulator</h2>
    <div class="section-actions paper-toolbar">
      <div class="form-field"><label for="paper-instrument">Synthetic instrument</label>
      <select id="paper-instrument" data-paper-instrument disabled>${instruments.map(({ id, label }) => `<option value="${id}">${e(label)}</option>`).join('')}</select></div>
      <button class="button button-outline" type="button" data-paper-toggle disabled>Pause synthetic feed</button>
      <button class="button button-outline" type="button" data-paper-reset disabled>Reset simulation</button>
    </div>
    <p class="paper-feed">Synthetic feed: <span data-paper-feed role="status">Loading</span></p>
    <div class="paper-grid">
      <section class="card paper-market" aria-labelledby="paper-market-title">
        <h3 id="paper-market-title">Market data</h3>
        <dl class="paper-quotes">
          <div><dt>Bid</dt><dd data-paper-bid>—</dd></div>
          <div><dt>Ask</dt><dd data-paper-ask>—</dd></div>
          <div><dt>Quote sequence</dt><dd data-paper-sequence>—</dd></div>
          <div><dt>Simulated source time</dt><dd data-paper-timestamp>—</dd></div>
        </dl>
        <figure><canvas width="680" height="180" role="img" aria-label="Chart of the last 40 synthetic midprices. Current bid and ask are listed above." data-paper-chart></canvas><figcaption>Synthetic midprice history</figcaption></figure>
      </section>
      <section class="card paper-order" aria-labelledby="paper-order-title">
        <h3 id="paper-order-title">Paper order and position</h3>
        <form data-paper-form novalidate>
          <fieldset disabled><legend class="sr-only">Paper market order</legend>
            <div class="form-field"><label for="paper-quantity">Quantity</label><input id="paper-quantity" data-paper-quantity type="number" min="1" max="10" step="1" value="1" required aria-describedby="paper-status"></div>
            <div class="section-actions">
              <button class="button button-primary" type="submit" value="buy">Paper Buy</button>
              <button class="button button-outline" type="submit" value="sell">Paper Sell</button>
              <button class="button button-outline" type="button" data-paper-cancel disabled>Cancel paper order</button>
            </div>
          </fieldset>
        </form>
        <dl class="paper-quotes">
          <div><dt>Simulated position (units)</dt><dd data-paper-position>—</dd></div>
          <div><dt>Synthetic P&amp;L (demo credits)</dt><dd data-paper-pnl>—</dd></div>
        </dl>
        <noscript><p>Enable JavaScript to run the paper simulator.</p></noscript>
        <p id="paper-status" data-paper-status role="status"></p>
      </section>
      <section class="card"><h3 id="paper-orders-title">Recent paper orders</h3><ol class="paper-log" tabindex="0" aria-labelledby="paper-orders-title" data-paper-orders><li>No paper orders.</li></ol></section>
      <section class="card"><h3 id="paper-audit-title">Event and audit log</h3><ol class="paper-log" tabindex="0" aria-labelledby="paper-audit-title" data-paper-audit></ol></section>
    </div>
  </section>`;
}

export function tradingLabPage() {
  return `<article class="detail-page shell">
    ${breadcrumbs([homeLink, { name: tradingLab.title }])}
    <header class="detail-heading"><h1>${e(tradingLab.title)}</h1>
    <p class="lead">Engineering demonstration using synthetic/paper data. No live brokerage execution and no investment advice.</p>
    <a class="text-link" href="#paper-simulator">Open the paper simulator</a></header>
    ${paperSimulator()}
    <div class="detail-layout work-layout paper-explanation"><div class="prose">
      <section><h2>Architecture</h2>
        <ol>
          <li>Browser UI selects an instrument and displays quotes.</li>
          <li>A synthetic market-data stream generates fictional bid and ask prices.</li>
          <li>The normalization layer converts quote values to integer minor units and rejects old sequences.</li>
          <li>A manual order request supplies the instrument, side, and quantity. The same boundary could accept a strategy request.</li>
          <li>Validation and risk rules check quote freshness, quantity, request rate, and paper position limits.</li>
          <li>The idempotent order service reuses the result of a repeated request ID within the session.</li>
          <li>The simulated broker adapter advances pending orders and emits accepted, filled, or cancelled transitions.</li>
          <li>Execution events update the position ledger once per fill. The audit log records feed and order transitions.</li>
        </ol>
      </section>
      <section><h2>Feed and order reliability</h2>
        <p>Quote sequence numbers establish event order and let the normalizer discard duplicates. Pausing the stream marks prices stale and blocks new orders. Reconnecting takes a fresh synthetic quote before work resumes. A real-time WebSocket market-data system would detect gaps, use bounded reconnect retries, and reconcile against a fresh snapshot before accepting order requests.</p>
        <p>In this lab, the request ID deduplicates order retries and terminal order states prevent duplicate fills from changing the ledger. A one-order-per-tick limit bounds submissions. In a broker API integration, persisted request keys, execution IDs, and server timestamps would let the service correlate retries with broker records. Here, displayed timestamps are simulated source times from the browser clock.</p>
      </section>
      <section><h2>Auditability and reconciliation</h2>
        <p>The in-memory ledger tracks signed paper quantity and cash movements. Displayed P&amp;L marks the position at the synthetic midpoint in demo credits. A production trading platform would reconcile its durable execution log and ledger with the broker’s reported fills and flag mismatches for review.</p>
        <p>Try pausing the feed after submitting an order. You can cancel it while the quote is stale, or reconnect and follow the accepted and filled events in the audit log. Reset clears the simulation session.</p>
      </section>
      <section><h2>Related professional work</h2><p>This lab illustrates market-data and paper-order engineering. My documented production experience covers payment-provider integrations, refunds, disputes, and transaction reporting in the ${link('/work/cardeye/', 'CardEye payment gateway case study')}.</p></section>
    </div><aside class="detail-aside"><div class="card"><h2>Related engineering</h2>${list([
      link('/services/api-integration/', 'Laravel API development and integration'),
      link('/blog/transactional-outbox-in-laravel/', 'Handling asynchronous events with a transactional outbox'),
    ])}</div></aside></div>
    <div class="section-actions">${action('/contact/', 'Discuss a market-data prototype', { primary: true })}</div>
  </article>`;
}

export function contactPage() {
  return `<div class="detail-page shell" id="contact">
    ${breadcrumbs([homeLink, { name: 'Contact' }])}
    <header class="detail-heading"><h1>Contact Rao Nasir</h1><p class="lead">Discuss a Laravel integration, a performance issue, an upcoming product release, or a remote software engineering role.</p></header>
    <div class="contact-layout"><div class="prose"><h2>What to include</h2>
    <p>For a project, tell me which workflow needs to change, what the current system looks like, and when the work needs to be ready. For a role, share the stack, responsibilities, contract type, and required time-zone overlap.</p>
    <p>See my ${link(remoteWork.path, 'remote availability and collaboration approach')} for working hours and engagement options.</p>
    <p>For model APIs or automation, see ${link('/services/ai-integration/', 'AI integration and application development')} and choose <strong>AI Integration &amp; Automation</strong> in the project type field.</p>
    <p>Email me at ${link(`mailto:${profile.email}`, profile.email)} or reach me on ${link(profile.links.LinkedIn, 'LinkedIn')}.</p>
    ${bookingLink ? `<div class="section-actions">${action(bookingLink, 'Schedule a consultation', { conversion: 'schedule_meeting' })}</div>` : ''}</div>
    <div class="contact-interactions">${projectBrief()}${contactForm()}${relevantWork()}</div></div>
  </div>`;
}

export function privacyPage() {
  return `<div class="detail-page shell">
    ${breadcrumbs([homeLink, { name: 'Privacy' }])}
    <header class="detail-heading"><h1>Portfolio privacy</h1><p class="lead">How this portfolio handles information you choose to share.</p></header>
    <div class="prose"><section><h2>Contact inquiries</h2><p>I use the name, email address, and project details you enter to review and respond to your inquiry. Inquiries may be stored in Google Sheets and sent by email through Resend, depending on the site configuration. A rate limiter uses keyed hashes of the submitting address and email to reduce spam.</p>
    <p>Please omit credentials, payment details, and confidential records. Contact me at ${link(`mailto:${profile.email}`, profile.email)} with questions about an inquiry or to request its removal.</p></section>
    <section><h2>Analytics and site preferences</h2><p>The site stores your color theme preference in your browser. If analytics are enabled, you can choose whether to allow measurement. The site records page activity and interactions such as clicks or a successful inquiry. Contact form values are excluded from analytics events.</p></section>
    <section><h2>Portfolio assistant</h2><p>Rao’s AI Assistant searches public portfolio information in your browser. Your recent questions, the corresponding answer references, and your chat language are saved in this browser when local storage is available. Use Clear chat to remove saved history. Inquiry drafts stay in memory until you choose a contact option. Continue to Contact stores a draft temporarily in this tab so you can review it on the contact page and choose whether to send it. If you allow optional analytics, the site counts assistant interactions using event names. Question text and draft fields stay out of those events.</p></section>
    <section><h2>Scheduling and external links</h2><p>The scheduling link opens Calendly, which handles the information you enter when booking. LinkedIn, GitHub, WhatsApp, and other external sites apply their own privacy practices.</p></section></div>
  </div>`;
}
