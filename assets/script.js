const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function setupTheme() {
  const root = document.documentElement;
  const toggle = document.querySelector('[data-theme-toggle]');
  if (!(toggle instanceof HTMLButtonElement)) return;
  const themeColor = document.querySelector('meta[name="theme-color"]');

  function apply(theme) {
    root.dataset.theme = theme;
    toggle.setAttribute('aria-label', `Use ${theme === 'dark' ? 'light' : 'dark'} theme`);
    themeColor?.setAttribute('content', window.getComputedStyle(root).getPropertyValue('--bg').trim());
  }

  apply(root.dataset.theme || 'dark');
  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    const nextTheme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    apply(nextTheme);
    try {
      localStorage.setItem('portfolio-theme', nextTheme);
    } catch {
      // The current page still reflects the selected theme.
    }
  });
}

function setupNavigation() {
  const nav = document.getElementById('site-nav');
  const toggle = document.querySelector('[data-menu-toggle]');
  const top = /** @type {HTMLAnchorElement | null} */ (document.querySelector('a[data-back-top]'));
  const header = /** @type {HTMLElement | null} */ (document.querySelector('.site-header'));
  if (!nav || !(toggle instanceof HTMLButtonElement) || !(top instanceof HTMLAnchorElement) || !(header instanceof HTMLElement)) return;
  const links = /** @type {NodeListOf<HTMLAnchorElement>} */ (nav.querySelectorAll('a[data-section-link]'));
  const sections = [...links].map(link => /** @type {const} */ ([
    link, document.getElementById(link.hash.slice(1)),
  ])).filter(([, section]) => section);

  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  }

  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    const open = !nav.classList.contains('is-open');
    setMenu(open);
    const first = nav.querySelector('a[aria-current]') || nav.querySelector('a');
    if (open && first instanceof HTMLAnchorElement) first.focus();
  });
  nav.addEventListener('click', event => {
    const anchor = event.target instanceof Element ? event.target.closest('a[href]') : null;
    if (!(anchor instanceof HTMLAnchorElement) || !nav.classList.contains('is-open')) return;
    setMenu(false);
    if (anchor.pathname === location.pathname && anchor.hash) {
      const destination = document.getElementById(anchor.hash.slice(1));
      destination?.setAttribute('tabindex', '-1');
      destination?.focus({ preventScroll: true });
    }
  });
  header.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('is-open')) {
      setMenu(false);
      toggle.focus();
    }
  });
  document.addEventListener('click', event => {
    if (nav.classList.contains('is-open') && event.target instanceof Element &&
      !header.contains(event.target) && !event.target.closest('#portfolio-jump')) setMenu(false);
  });
  window.matchMedia('(max-width: 1050px)').addEventListener('change', () => setMenu(false));

  let observer;
  function trackSections() {
    observer?.disconnect();
    const sectionsInView = new Set();
    const headerBottom = header.offsetHeight;
    observer = new IntersectionObserver(entries => {
      for (const { isIntersecting, target } of entries) {
        if (isIntersecting) sectionsInView.add(target);
        else sectionsInView.delete(target);
      }
      const active = sections.findLast(([, section]) => sectionsInView.has(section))?.[0];
      for (const [link] of sections) {
        if (link === active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      }
    }, { rootMargin: `-${headerBottom}px 0px -${Math.max(0, window.innerHeight - headerBottom - 90)}px 0px` });
    for (const [, section] of sections) observer.observe(section);
  }
  if (sections.length && 'IntersectionObserver' in window) {
    trackSections();
    window.addEventListener('resize', trackSections, { passive: true });
  }
  function updateBackToTop() {
    const hidden = window.scrollY < 650;
    if (top.hidden !== hidden) top.hidden = hidden;
  }
  updateBackToTop();
  window.addEventListener('scroll', updateBackToTop, { passive: true });
}

function setupFilters() {
  for (const region of /** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll('[data-filter]'))) {
    const controls = /** @type {HTMLElement} */ (region.querySelector('[data-controls]'));
    const buttons = [.../** @type {NodeListOf<HTMLButtonElement>} */ (controls.querySelectorAll('[data-category]'))];
    const search = /** @type {HTMLInputElement | null} */ (controls.querySelector('[data-search]'));
    const tag = /** @type {HTMLSelectElement | null} */ (controls.querySelector('[data-tag]'));
    const items = /** @type {NodeListOf<HTMLElement>} */ (region.querySelectorAll('[data-filter-item]'));
    const groups = /** @type {NodeListOf<HTMLElement>} */ (region.querySelectorAll('[data-filter-group]'));
    const empty = /** @type {HTMLElement} */ (region.querySelector('[data-empty]'));
    const status = region.querySelector('[data-filter-status]');
    const initialCategory = region.dataset.initialCategory || '';
    let category = initialCategory;

    function filter() {
      const query = search?.value.trim().toLocaleLowerCase() || '';
      let visible = 0;
      for (const item of items) {
        const text = item.dataset.searchText ?? item.textContent;
        const tags = item.dataset.tags?.split('|') ?? [];
        item.hidden = Boolean((category && item.dataset.category !== category) ||
          (query && !text.toLocaleLowerCase().includes(query)) ||
          (tag?.value && !tags.includes(tag.value)));
        if (!item.hidden) visible++;
      }
      for (const group of groups) group.hidden = !group.querySelector('[data-filter-item]:not([hidden])');
      empty.hidden = visible > 0;
      status.textContent = `${visible} ${visible === 1 ? 'result' : 'results'}`;
    }

    /** @param {HTMLButtonElement} button */
    function select(button) {
      category = button.dataset.category;
      for (const option of buttons) option.setAttribute('aria-pressed', String(option === button));
      filter();
    }

    controls.hidden = false;
    for (const button of buttons) button.addEventListener('click', () => select(button));
    search?.addEventListener('input', filter);
    tag?.addEventListener('change', filter);
    if (initialCategory) select(buttons.find(button => button.dataset.category === initialCategory) || buttons[0]);
  }
}

function setupMotion() {
  if (reducedMotion.matches || !('IntersectionObserver' in window)) return;
  const scrollReveal = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      scrollReveal.unobserve(target);
      target.classList.add('scroll-arrived');
    }
  }, { threshold: .2 });
  for (const element of document.querySelectorAll('.section-heading, [data-scroll-reveal]')) scrollReveal.observe(element);
}

setupTheme();
setupNavigation();
setupFilters();
setupMotion();
import('./command-palette.js').then(module => module.setupCommandPalette()).catch(() => {});

function openArchitecture() {
  if (!location.hash.startsWith('#design-')) return;
  const example = document.getElementById(location.hash.slice(1));
  if (example instanceof HTMLDetailsElement && example.matches('.architecture-example')) example.open = true;
}
window.addEventListener('hashchange', openArchitecture);
openArchitecture();

/** @param {Element} element @param {() => void} load */
function whenNearViewport(element, load) {
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      load();
    }, { rootMargin: '450px' });
    observer.observe(element);
  } else {
    load();
  }
}

const github = document.querySelector('[data-github]');
if (github) whenNearViewport(github, () => {
  import('./github.js')
    .then(module => module.loadGitHub(github))
    .catch(() => { github.querySelector('[data-github-status]').textContent = 'Live GitHub data is temporarily unavailable.'; });
});

const copy = document.querySelector('[data-copy-link]');
if (copy instanceof HTMLButtonElement && navigator.clipboard) {
  copy.hidden = false;
  copy.addEventListener('click', async () => {
    const status = document.querySelector('[data-copy-status]');
    try {
      await navigator.clipboard.writeText(location.origin + location.pathname);
      status.textContent = 'Article link copied.';
    } catch {
      status.textContent = 'Copy the article URL from your address bar.';
    }
  });
}

const contactForm = document.querySelector('[data-contact-form]');
if (contactForm) import('./contact.js').then(module => module.setupContact(contactForm)).catch(() => {});
const relevantWork = /** @type {HTMLElement | null} */ (document.querySelector('[data-relevant-work]'));
if (relevantWork && !contactForm) import('./inquiry-tools.js').then(module => module.setupRecommendations(relevantWork)).catch(() => {});

const routerForm = document.querySelector('[data-workflow-router]');
if (routerForm instanceof HTMLFormElement) {
  import('./workflow-router.js').then(module => module.setupWorkflowRouter(routerForm)).catch(() => {
    routerForm.querySelector('[data-router-status]').textContent = 'The local workflow demo could not load.';
  });
}

const articleContents = document.querySelector('[data-article-contents]');
if (articleContents instanceof HTMLDetailsElement && window.matchMedia('(min-width: 681px)').matches) articleContents.open = true;

const tradingLab = document.querySelector('[data-trading-lab]');
if (tradingLab instanceof HTMLElement) {
  import('./trading-lab.js').then(module => module.setupTradingLab(tradingLab)).catch(() => {
    tradingLab.querySelector('[data-paper-status]').textContent = 'The paper simulator could not load.';
  });
}

const assistantLauncher = document.querySelector('[data-assistant-launcher]');
if (assistantLauncher instanceof HTMLButtonElement) {
  const feedback = document.querySelector('[data-assistant-launch-feedback]');
  const dismissalKey = 'portfolio-assistant-dismissed';
  let assistant;
  let loading;
  let interacted = false;
  assistantLauncher.hidden = false;

  function dismissed() {
    try { return sessionStorage.getItem(dismissalKey) === '1'; }
    catch { return false; }
  }

  function rememberDismissal() {
    interacted = true;
    try { sessionStorage.setItem(dismissalKey, '1'); }
    catch { /* The open page still remembers the dismissal. */ }
  }

  async function showAssistant(automatic) {
    if (automatic && (interacted || dismissed() || location.hash || document.querySelector('dialog[open]'))) return;
    try {
      loading ??= import('./portfolio-assistant.js').then(module => module.createPortfolioAssistant()).catch(error => {
        loading = undefined;
        throw error;
      });
      assistant = await loading;
      if (automatic && (interacted || location.hash || document.querySelector('dialog[open]'))) return;
      assistant.open(assistantLauncher, { automatic, onClose: rememberDismissal });
    } catch {
      if (!automatic) feedback.removeAttribute('hidden');
    }
  }

  assistantLauncher.addEventListener('click', async () => {
    interacted = true;
    if (assistant?.close() || assistantLauncher.getAttribute('aria-disabled') === 'true') return;
    feedback.setAttribute('hidden', '');
    assistantLauncher.setAttribute('aria-disabled', 'true');
    try {
      await showAssistant(false);
    } finally {
      assistantLauncher.removeAttribute('aria-disabled');
    }
  });

  if (assistantLauncher.hasAttribute('data-assistant-default')) {
    const schedule = () => {
      if (window.requestIdleCallback) window.requestIdleCallback(() => showAssistant(true), { timeout: 1500 });
      else window.setTimeout(() => showAssistant(true), 200);
    };
    if (document.readyState === 'complete') schedule();
    else window.addEventListener('load', schedule, { once: true });
  }
}
