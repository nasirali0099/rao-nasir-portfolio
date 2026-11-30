const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function setupTheme() {
  const root = document.documentElement;
  const toggle = document.querySelector('[data-theme-toggle]');
  if (!(toggle instanceof HTMLButtonElement)) return;
  const preference = window.matchMedia('(prefers-color-scheme: light)');
  let override;

  function apply(theme) {
    root.dataset.theme = theme;
    toggle.setAttribute('aria-label', `Use ${theme === 'dark' ? 'light' : 'dark'} theme`);
  }
  try {
    override = localStorage.getItem('portfolio-theme');
  } catch {
    // Theme changes remain available during this visit.
  }
  if (!['dark', 'light'].includes(override)) override = null;

  apply(root.dataset.theme || 'dark');
  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    override = root.dataset.theme === 'dark' ? 'light' : 'dark';
    apply(override);
    try {
      localStorage.setItem('portfolio-theme', override);
    } catch {
      // The current page still reflects the selected theme.
    }
  });
  preference.addEventListener('change', event => {
    if (!override) apply(event.matches ? 'light' : 'dark');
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
    if (nav.classList.contains('is-open') && event.target instanceof Node && !header.contains(event.target)) setMenu(false);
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

  const counters = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      counters.unobserve(target);
      const total = Number(target.getAttribute('data-count'));
      const format = new Intl.NumberFormat('en-US');
      let start;
      function update(time) {
        start ??= time;
        const progress = reducedMotion.matches ? 1 : Math.min((time - start) / 450, 1);
        target.textContent = format.format(Math.round(total * (.8 + progress * .2)));
        if (progress < 1) requestAnimationFrame(update);
      }
      requestAnimationFrame(update);
    }
  }, { threshold: .5 });
  for (const count of document.querySelectorAll('[data-count]')) counters.observe(count);

  const skills = document.querySelector('[data-hero-skills]');
  if (!skills) return;
  const values = JSON.parse(skills.getAttribute('data-hero-skills'));
  const keyword = skills.querySelector('[data-keyword]');
  if (values.length < 2) return;
  const timer = window.setInterval(() => {
    if (reducedMotion.matches) {
      window.clearInterval(timer);
      return;
    }
    if (document.hidden || skills.getBoundingClientRect().top >= window.innerHeight) return;
    const next = values.indexOf(keyword.textContent) + 1;
    keyword.textContent = values[next];
    keyword.classList.remove('keyword-change');
    requestAnimationFrame(() => keyword.classList.add('keyword-change'));
    if (next === values.length - 1) window.clearInterval(timer);
  }, 1900);
}

setupTheme();
setupNavigation();
setupFilters();
setupMotion();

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

const articleContents = document.querySelector('[data-article-contents]');
if (articleContents instanceof HTMLDetailsElement && window.matchMedia('(min-width: 681px)').matches) articleContents.open = true;

const bookingWidget = document.querySelector('.calendly-inline-widget');
if (bookingWidget instanceof HTMLElement) {
  const initialize = () => {
    if (!window.Calendly?.initInlineWidget) return;
    window.Calendly.initInlineWidget({ url: bookingWidget.dataset.url, parentElement: bookingWidget });
    bookingWidget.hidden = false;
  };
  whenNearViewport(bookingWidget.parentElement, () => {
    const script = document.createElement('script');
    script.src = 'https://assets.calendly.com/assets/external/widget.js';
    script.async = true;
    script.addEventListener('load', initialize, { once: true });
    document.head.append(script);
  });
}
