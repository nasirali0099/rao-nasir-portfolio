const config = document.querySelector('script[data-analytics]');
const preferenceKey = 'portfolio-analytics';
const controls = document.getElementById('analytics-settings');
const toggle = /** @type {HTMLButtonElement | null} */ (document.querySelector('[data-analytics-preferences]'));
const eventNames = new Set([
  'hero_case_studies_click', 'contact_start', 'contact_submit_success', 'cv_download',
  'linkedin_click', 'github_click', 'case_study_view', 'ai_lab_open', 'trading_lab_open', 'project_brief_complete',
  'hire_me', 'schedule_meeting', 'service_inquiry',
  'assistant_open', 'assistant_question_select', 'assistant_category_select', 'assistant_hire_click',
  'assistant_contact_click', 'assistant_interview_request', 'assistant_project_start', 'assistant_quote_request',
]);

if (config instanceof HTMLElement && controls instanceof HTMLElement && toggle instanceof HTMLButtonElement) {
  const ga4 = config.dataset.ga4;
  const pageEvent = config.dataset.pageEvent;
  const vercel = config.dataset.vercel === 'true';
  const vercelEvents = vercel && config.dataset.vercelEvents === 'true';
  const counted = new Set();
  let allowed = false;
  try {
    allowed = localStorage.getItem(preferenceKey) === 'allowed';
  } catch {
    // Preference controls still work for this visit.
  }

  function appendScript(src) {
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    document.head.append(script);
  }

  function track(name) {
    if (!allowed || !eventNames.has(name)) return;
    if (ga4) window.gtag?.('event', name);
    if (vercelEvents) window.va?.('event', { name });
  }

  function trackOnce(name) {
    if (!allowed || !eventNames.has(name) || counted.has(name)) return;
    counted.add(name);
    track(name);
  }

  function privateVercelEvent(event) {
    if (!allowed || !event?.url || !URL.canParse(event.url, location.origin)) return null;
    const url = new URL(event.url, location.origin);
    return { ...event, url: url.origin + url.pathname };
  }

  let started = false;
  function enableAnalytics() {
    if (started) return;
    started = true;
    if (ga4) {
      window.dataLayer ||= [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date());
      const referrer = URL.canParse(document.referrer) ? new URL(document.referrer).origin : '';
      window.gtag('config', ga4, {
        page_location: location.origin + location.pathname,
        page_referrer: referrer,
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
      });
      appendScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4)}`);
    }
    if (vercel) {
      window.va ||= (...args) => (window.vaq ||= []).push(args);
      window.si ||= (...args) => (window.siq ||= []).push(args);
      window.va('beforeSend', privateVercelEvent);
      window.si('beforeSend', privateVercelEvent);
      appendScript('/_vercel/insights/script.js');
      appendScript('/_vercel/speed-insights/script.js');
    }
    trackOnce(pageEvent);
  }

  function save(value) {
    try {
      localStorage.setItem(preferenceKey, value ? 'allowed' : 'declined');
    } catch {
      // An ephemeral preference is used when storage is unavailable.
    }
    allowed = value;
  }

  function showControls(open) {
    controls.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    if (open) controls.querySelector('button')?.focus();
    else toggle.focus();
  }

  toggle.hidden = false;
  toggle.addEventListener('click', () => showControls(controls.hidden));
  controls.querySelector('[data-analytics-allow]').addEventListener('click', () => {
    save(true);
    enableAnalytics();
    showControls(false);
    document.querySelector('[data-analytics-status]').textContent = 'Optional analytics enabled.';
  });
  controls.querySelector('[data-analytics-decline]').addEventListener('click', () => {
    const wasAllowed = allowed;
    save(false);
    if (ga4 && wasAllowed) window[`ga-disable-${ga4}`] = true;
    if (wasAllowed) location.reload();
    else {
      showControls(false);
      document.querySelector('[data-analytics-status]').textContent = 'Optional analytics declined.';
    }
  });
  document.addEventListener('click', event => {
    if (!(event.target instanceof Element)) return;
    const link = event.target.closest('a');
    if (!link) return;
    let name = link.dataset.conversion;
    if (!name && link.hasAttribute('download') && link.origin === location.origin && link.pathname.endsWith('.pdf')) name = 'cv_download';
    if (!name && ['www.linkedin.com', 'linkedin.com'].includes(link.hostname) && link.pathname.startsWith('/in/')) name = 'linkedin_click';
    if (!name && link.hostname === 'github.com' && link.pathname !== '/') name = 'github_click';
    if (!name && (link.hash === '#book-appointment' || link.hostname === 'calendly.com')) name = 'schedule_meeting';
    if (!name && (link.hasAttribute('data-project-type') || link.pathname === '/contact/' && new URL(link.href).searchParams.has('service'))) name = 'service_inquiry';
    if (name) track(name);
  });
  const contact = document.querySelector('[data-contact-form]');
  for (const eventName of ['input', 'change']) {
    contact?.addEventListener(eventName, event => {
      if (event.isTrusted && event.target instanceof Element && event.target.closest('[data-inquiry-guide], [data-lead-field]')) {
        trackOnce('contact_start');
      }
    });
  }
  document.addEventListener('portfolio-inquiry-sent', () => track('contact_submit_success'));
  document.addEventListener('portfolio-brief-complete', () => trackOnce('project_brief_complete'));
  document.addEventListener('portfolio-assistant-event', event => {
    if (event instanceof window.CustomEvent && typeof event.detail === 'string' && event.detail.startsWith('assistant_')) track(event.detail);
  });
  if (allowed) enableAnalytics();
}
