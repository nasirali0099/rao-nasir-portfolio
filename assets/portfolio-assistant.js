import { createAssistantSearch, createQuestionIndex, relatedQuestions, languages, historyKey, historyLimit, questionLimit, restoreAssistantHistory } from './assistant-search.js';
import { chatCopy as copy, topicLabels } from './assistant-copy.js';
import { createLeadFlow } from './assistant-leads.js';

/** @typedef {import('./assistant-search.js').Knowledge} Knowledge */
/** @typedef {import('./assistant-search.js').Language} Language */
/** @typedef {{ question: string, id: string, language: Language }} Turn */

function trackAssistant(name) {
  document.dispatchEvent(new window.CustomEvent('portfolio-assistant-event', { detail: name }));
}

function loadStyles() {
  return new Promise((resolve, reject) => {
    const sheet = document.createElement('link');
    sheet.rel = 'stylesheet';
    sheet.href = new URL('portfolio-assistant.css', import.meta.url).href;
    sheet.onload = resolve;
    sheet.onerror = () => {
      sheet.remove();
      reject(new Error('Assistant stylesheet failed to load.'));
    };
    document.head.append(sheet);
  });
}

let resources;
function loadResources() {
  resources ??= Promise.all([
    import(new URL('portfolio-fuse.js', import.meta.url).href),
    fetch(new URL('assistant-knowledge.json', import.meta.url)).then(response => {
      if (!response.ok) throw new Error('Assistant knowledge failed to load.');
      return response.json();
    }),
  ]).catch(error => {
    resources = undefined;
    throw error;
  });
  return resources;
}

let styles;
export async function createPortfolioAssistant() {
  styles ??= loadStyles().catch(error => {
    styles = undefined;
    throw error;
  });
  const [[{ default: Fuse }, knowledge]] = await Promise.all([loadResources(), styles]);
  return setupAssistant(knowledge, Fuse);
}

/** @param {Knowledge} knowledge @param {typeof import('fuse.js').default} Fuse */
function setupAssistant(knowledge, Fuse) {
  const entries = new Map(knowledge.entries.map(entry => [entry.id, entry]));
  const findAnswer = createAssistantSearch(knowledge.entries, Fuse, knowledge.questions);
  const questions = createQuestionIndex(knowledge.questions, Fuse);
  const projects = new Map(knowledge.projects.map(project => [project.id, project]));
  let saved = restoreAssistantHistory(null, new Set(entries.keys()));
  try {
    saved = restoreAssistantHistory(localStorage.getItem(historyKey), new Set(entries.keys()));
  } catch {
    // Chat can run in memory with browser storage off.
  }
  let { language } = saved;
  /** @type {Turn[]} */
  let turns = saved.turns;

  const dialog = document.createElement('dialog');
  dialog.id = 'portfolio-assistant';
  dialog.className = 'assistant-dialog';
  dialog.setAttribute('aria-labelledby', 'assistant-title');
  dialog.setAttribute('aria-describedby', 'assistant-intro');
  // Static markup only. Messages, translations and links are assigned as text or validated URLs.
  dialog.innerHTML = `
    <div class="assistant-heading">
      <div class="assistant-identity">
        <span class="assistant-avatar"><svg class="icon" aria-hidden="true"><use href="#i-message"></use></svg></span>
        <div><h2 id="assistant-title" lang="en" dir="ltr" tabindex="-1">Rao's AI Assistant</h2><span class="assistant-badge" data-assistant-badge></span></div>
      </div>
      <div class="assistant-window-controls">
        <button type="button" class="icon-button" data-assistant-minimize><span aria-hidden="true">−</span></button>
        <button type="button" class="icon-button" data-assistant-maximize aria-pressed="false"><span aria-hidden="true">□</span></button>
        <button type="button" class="icon-button assistant-close" data-assistant-close><span aria-hidden="true">×</span></button>
      </div>
    </div>
    <div class="assistant-body" role="region" tabindex="0">
      <div class="assistant-context">
        <details class="assistant-welcome" open><summary data-assistant-welcome></summary><p id="assistant-intro"></p></details>
        <div class="assistant-tools">
          <label for="assistant-language" class="sr-only" data-assistant-label></label>
          <select id="assistant-language"></select>
          <button type="button" class="button button-outline" data-assistant-clear></button>
        </div>
      </div>
      <details class="assistant-browser" open>
        <summary data-assistant-explore></summary>
        <div data-lead-starter class="assistant-starters"></div>
        <section class="assistant-lead" data-assistant-lead aria-label="Inquiry draft" hidden></section>
        <div class="assistant-categories" role="group"></div>
        <label class="sr-only" for="assistant-question-search" data-assistant-search-label></label>
        <input id="assistant-question-search" type="search" autocomplete="off">
        <div class="assistant-prompts" id="assistant-question-list" role="group"></div>
        <button type="button" class="button button-outline" data-assistant-more aria-controls="assistant-question-list" hidden></button>
      </details>
      <div class="assistant-log" role="log" aria-relevant="additions" hidden></div>
    </div>
    <p class="assistant-feedback" role="status" aria-atomic="true"><span class="assistant-dots" aria-hidden="true" hidden><i></i><i></i><i></i></span><span data-assistant-feedback></span></p>
    <div class="assistant-completions" role="group" hidden></div>
    <form class="assistant-form">
      <label for="assistant-question" class="sr-only"></label>
      <input id="assistant-question" type="text" name="question" autocomplete="off" enterkeyhint="send" dir="auto" aria-describedby="assistant-privacy" required>
      <button type="submit" class="button button-primary"></button>
    </form>
    <p id="assistant-privacy" class="assistant-privacy"></p>
    <details class="assistant-links">
      <summary data-assistant-links></summary><nav class="assistant-actions"></nav>
    </details>
    <nav class="assistant-profiles"></nav>`;
  document.body.append(dialog);
  const title = /** @type {HTMLElement} */ (dialog.querySelector('#assistant-title'));
  const log = /** @type {HTMLElement} */ (dialog.querySelector('.assistant-log'));
  const prompts = /** @type {HTMLElement} */ (dialog.querySelector('.assistant-prompts'));
  const browser = /** @type {HTMLDetailsElement} */ (dialog.querySelector('.assistant-browser'));
  const body = /** @type {HTMLElement} */ (dialog.querySelector('.assistant-body'));
  const welcome = /** @type {HTMLDetailsElement} */ (dialog.querySelector('.assistant-welcome'));
  const topics = /** @type {HTMLElement} */ (dialog.querySelector('.assistant-categories'));
  const search = /** @type {HTMLInputElement} */ (dialog.querySelector('#assistant-question-search'));
  const more = /** @type {HTMLButtonElement} */ (dialog.querySelector('[data-assistant-more]'));
  const completions = /** @type {HTMLElement} */ (dialog.querySelector('.assistant-completions'));
  const starters = /** @type {HTMLElement} */ (dialog.querySelector('[data-lead-starter]'));
  const leadPanel = /** @type {HTMLElement} */ (dialog.querySelector('[data-assistant-lead]'));
  const profiles = /** @type {HTMLElement} */ (dialog.querySelector('.assistant-profiles'));
  const actions = /** @type {HTMLElement} */ (dialog.querySelector('.assistant-actions'));
  const form = /** @type {HTMLFormElement} */ (dialog.querySelector('.assistant-form'));
  const input = /** @type {HTMLInputElement} */ (form.querySelector('input'));
  const send = /** @type {HTMLButtonElement} */ (form.querySelector('button'));
  const select = /** @type {HTMLSelectElement} */ (dialog.querySelector('#assistant-language'));
  const clear = /** @type {HTMLButtonElement} */ (dialog.querySelector('[data-assistant-clear]'));
  const close = /** @type {HTMLButtonElement} */ (dialog.querySelector('[data-assistant-close]'));
  const dots = /** @type {HTMLElement} */ (dialog.querySelector('.assistant-dots'));
  const feedback = dialog.querySelector('[data-assistant-feedback]');
  const minimize = /** @type {HTMLButtonElement} */ (dialog.querySelector('[data-assistant-minimize]'));
  const maximize = /** @type {HTMLButtonElement} */ (dialog.querySelector('[data-assistant-maximize]'));
  const lead = createLeadFlow(leadPanel, knowledge, renderLinks, trackAssistant);
  let timer;
  let category = 'popular';
  let expanded = false;
  let general = false;
  let launcherButton;
  let unread = false;
  let large = false;
  for (const [value, label] of Object.entries(languages)) {
    const option = new window.Option(label, value);
    option.lang = value;
    select.add(option);
  }
  input.maxLength = questionLimit;

  function save() {
    try {
      localStorage.setItem(historyKey, JSON.stringify({ language, turns }));
    } catch {
      // The active conversation remains usable.
    }
  }

  /** @param {HTMLElement} container @param {Knowledge['actions']} links @param {Language} locale */
  function renderLinks(container, links, locale) {
    for (const link of links) {
      const url = URL.parse(link.href, location.origin);
      if (!url || !(['https:', 'mailto:'].includes(url.protocol) || (url.protocol === 'http:' && url.origin === location.origin))) continue;
      const anchor = document.createElement('a');
      anchor.href = url.href;
      anchor.textContent = link[locale] || link.en;
      anchor.lang = link[locale] ? locale : 'en';
      if (link.conversion) anchor.dataset.conversion = link.conversion;
      anchor.dir = 'auto';
      if ('download' in link && link.download && url.origin === location.origin) anchor.download = '';
      if (url.protocol === 'https:' && url.origin !== location.origin) {
        anchor.target = '_blank';
        anchor.rel = 'noopener noreferrer';
      }
      container.append(anchor);
    }
  }

  function textElement(tag, text) {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
  }

  function questionLabel(question, locale) {
    return question[locale] || question.en;
  }

  function questionButton(question, locale) {
    const button = textElement('button', questionLabel(question, locale));
    button.type = 'button';
    button.className = 'assistant-question-button';
    button.lang = question[locale] ? locale : 'en';
    button.dir = 'auto';
    button.setAttribute('aria-disabled', String(timer !== undefined));
    button.addEventListener('click', () => {
      if (timer !== undefined) return;
      trackAssistant('assistant_question_select');
      input.focus();
      ask(questionLabel(question, locale), question.answer, locale);
    });
    return button;
  }

  function renderQuestions() {
    const strings = copy[language];
    for (const button of topics.querySelectorAll('button')) button.setAttribute('aria-pressed', String(button.dataset.topic === category && !search.value.trim()));
    const choices = search.value.trim() ? questions.suggest(search.value, '', expanded ? knowledge.questions.length : 12)
      : general
        ? ['experience', 'skills', 'projects', 'certifications'].map(id => knowledge.questions.find(question => question.answer === id)).filter(Boolean)
        : knowledge.questions.filter(question => question.category === category);
    const limit = 5;
    prompts.replaceChildren(...choices.slice(0, expanded ? choices.length : limit).map(question => questionButton(question, language)));
    if (!choices.length) prompts.append(textElement('p', strings.missing));
    more.hidden = choices.length <= limit;
    more.textContent = expanded ? strings.fewer : strings.more;
    more.setAttribute('aria-expanded', String(expanded));
  }

  function renderCompletions() {
    const matches = input.value.trim().length >= 2 ? questions.suggest(input.value, '', 3) : [];
    completions.replaceChildren(...matches.map(question => questionButton(question, language)));
    completions.hidden = !matches.length;
  }

  /** @param {string} text @param {Language} locale @param {boolean} visitor @param {Knowledge['actions']} [links] */
  function appendMessage(text, locale, visitor, links = []) {
    const article = document.createElement('div');
    article.className = visitor ? 'assistant-message assistant-user' : 'assistant-message';
    article.lang = locale;
    const label = textElement('strong', visitor ? copy[locale].user : copy[locale].assistant);
    const message = textElement('p', text);
    message.dir = 'auto';
    article.append(label, message);
    if (links.length) {
      const destinations = document.createElement('div');
      destinations.className = 'assistant-answer-links';
      renderLinks(destinations, links, locale);
      article.append(destinations);
    }
    log.hidden = false;
    log.append(article);
    return article;
  }

  function appendPreview(parent, id, locale) {
    const project = projects.get(id);
    if (!project) return;
    const card = document.createElement('article');
    card.className = 'assistant-project';
    card.append(textElement('h3', project.title), textElement('p', project.summary), textElement('p', project.tags.join(' · ')));
    card.querySelectorAll('p').forEach(paragraph => { paragraph.lang = 'en'; });
    const links = document.createElement('div');
    links.className = 'assistant-answer-links';
    renderLinks(links, [
      { en: (project.overview ? copy[locale].project : copy[locale].caseStudy) + ` · ${project.title}`, href: project.href },
      ...(project.live ? [{ en: copy[locale].live + ` · ${project.title}`, href: project.live }] : []),
    ], locale);
    card.append(links);
    parent.append(card);
  }

  /** @param {Turn} turn */
  function appendAnswer(turn) {
    const answer = entries.get(turn.id) ?? entries.get('fallback');
    if (!answer) return;
    const localized = answer.translations?.[turn.language] || answer[turn.language];
    const previewPaths = new Set(answer.previews.map(id => projects.get(id)?.href));
    const links = answer.links.filter(link => !previewPaths.has(link.href));
    const article = appendMessage(localized || answer.en, localized ? turn.language : 'en', false, links);
    for (const id of answer.previews) appendPreview(article, id, turn.language);
    const related = relatedQuestions(knowledge.questions, turn.id);
    if (related.length) {
      const links = document.createElement('div');
      links.className = 'assistant-related';
      links.lang = turn.language;
      links.setAttribute('role', 'group');
      links.setAttribute('aria-label', copy[turn.language].related);
      links.append(textElement('p', copy[turn.language].related), ...related.map(question => questionButton(question, turn.language)));
      article.append(links);
    }
    if (!dialog.open) {
      unread = true;
      updateLauncher();
    }
  }

  function scrollToEnd() {
    if (!log.hidden) body.scrollTop = body.scrollHeight;
  }

  function renderHistory() {
    log.setAttribute('aria-live', 'off');
    log.replaceChildren();
    log.hidden = !turns.length;
    for (const turn of turns) {
      appendMessage(turn.question, turn.language, true);
      appendAnswer(turn);
    }
    unread = false;
    log.setAttribute('aria-live', 'polite');
    scrollToEnd();
  }

  function renderLanguage() {
    const strings = copy[language];
    dialog.lang = language;
    dialog.dir = ['ur', 'ar'].includes(language) ? 'rtl' : 'ltr';
    dialog.querySelector('#assistant-intro').textContent = strings.intro;
    dialog.querySelector('[data-assistant-welcome]').textContent = strings.welcome;
    dialog.querySelector('[data-assistant-links]').textContent = strings.actions;
    body.setAttribute('aria-label', strings.content);
    dialog.querySelector('[data-assistant-badge]').textContent = strings.badge;
    dialog.querySelector('#assistant-privacy').textContent = strings.privacy;
    dialog.querySelector('[data-assistant-label]').textContent = strings.language;
    dialog.querySelector('[data-assistant-explore]').textContent = strings.suggestions;
    dialog.querySelector('[data-assistant-search-label]').textContent = strings.search;
    search.placeholder = strings.search;
    form.querySelector('label').textContent = strings.question;
    input.placeholder = strings.placeholder;
    input.setCustomValidity('');
    close.setAttribute('aria-label', strings.close);
    minimize.setAttribute('aria-label', strings.minimize);
    maximize.setAttribute('aria-label', large ? strings.restore : strings.maximize);
    clear.textContent = strings.clear;
    clear.title = strings.newConversation;
    send.textContent = strings.send;
    select.value = language;
    log.setAttribute('aria-label', strings.history);
    actions.setAttribute('aria-label', strings.actions);
    profiles.setAttribute('aria-label', strings.profileLinks);
    prompts.setAttribute('aria-label', strings.suggestions);
    topics.setAttribute('aria-label', strings.suggestions);
    completions.setAttribute('aria-label', strings.autocomplete);
    topics.replaceChildren(...knowledge.categories.map((topic, index) => {
      const label = topicLabels[language]?.[index] || topic.en;
      const button = textElement('button', `${topic.icon} ${label}`);
      button.type = 'button';
      button.dataset.topic = topic.id;
      button.setAttribute('aria-controls', 'assistant-question-list');
      button.setAttribute('aria-label', label);
      button.addEventListener('click', () => {
        category = topic.id;
        general = false;
        expanded = false;
        search.value = '';
        lead.stop();
        trackAssistant('assistant_category_select');
        renderQuestions();
      });
      return button;
    }));
    starters.replaceChildren(...['recruiter', 'client', 'general'].map(kind => {
      const button = textElement('button', strings[kind]);
      button.type = 'button';
      button.addEventListener('click', () => {
        dialog.classList.add('assistant-engaged');
        if (kind === 'general') {
          lead.stop();
          general = true;
          category = 'experience';
          expanded = false;
          search.value = '';
          renderQuestions();
          prompts.querySelector('button')?.focus();
        } else lead.start(kind);
      });
      return button;
    }));
    actions.replaceChildren();
    profiles.replaceChildren();
    renderLinks(actions, knowledge.actions, language);
    renderLinks(profiles, knowledge.profiles, language);
    renderQuestions();
    renderCompletions();
  }

  function setTyping(active) {
    dots.hidden = !active;
    feedback.textContent = active ? copy[language].typing : '';
    // Preserve focus while preventing concurrent replies.
    send.setAttribute('aria-disabled', String(active));
    dialog.querySelectorAll('.assistant-question-button').forEach(button => button.setAttribute('aria-disabled', String(active)));
  }

  /** @param {string} question @param {string} [answerId] @param {Language} [locale] */
  function ask(question, answerId, locale = language) {
    if (timer !== undefined) return;
    question = question.trim();
    if (!question || question.length > questionLimit) return;
    dialog.classList.add('assistant-engaged');
    const turn = { question, ...(answerId ? { id: answerId, language: locale } : findAnswer(question, locale, turns.at(-1)?.id)) };
    lead.stop();
    browser.open = false;
    turns.push(turn);
    if (turns.length > historyLimit) {
      turns.shift();
      log.firstElementChild?.remove();
      log.firstElementChild?.remove();
    }
    save();
    input.value = '';
    renderCompletions();
    appendMessage(turn.question, turn.language, true);
    scrollToEnd();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      appendAnswer(turn);
      scrollToEnd();
      return;
    }
    setTyping(true);
    timer = window.setTimeout(() => {
      timer = undefined;
      setTyping(false);
      appendAnswer(turn);
      scrollToEnd();
    }, 360);
  }

  renderLanguage();
  renderHistory();
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!input.value.trim()) {
      input.setCustomValidity(copy[language].empty);
      input.reportValidity();
      return;
    }
    ask(input.value);
  });
  input.addEventListener('input', () => { input.setCustomValidity(''); renderCompletions(); });
  input.addEventListener('keydown', event => {
    if (event.key === 'ArrowDown' && !completions.hidden) {
      event.preventDefault();
      completions.querySelector('button')?.focus();
    }
  });
  search.addEventListener('input', () => { expanded = false; renderQuestions(); });
  more.addEventListener('click', () => { expanded = !expanded; renderQuestions(); });
  input.addEventListener('focus', () => dialog.classList.add('assistant-engaged'));
  select.addEventListener('change', () => {
    language = /** @type {Language} */ (Object.hasOwn(languages, select.value) ? select.value : 'en');
    renderLanguage();
    setTyping(timer !== undefined);
    save();
  });
  clear.addEventListener('click', () => {
    window.clearTimeout(timer);
    timer = undefined;
    turns = [];
    category = 'popular';
    expanded = false;
    general = false;
    search.value = '';
    input.value = '';
    unread = false;
    lead.stop();
    browser.open = true;
    renderQuestions();
    renderCompletions();
    updateLauncher();
    input.setCustomValidity('');
    renderHistory();
    setTyping(false);
    feedback.textContent = copy[language].cleared;
    try {
      localStorage.removeItem(historyKey);
    } catch {
      // The active conversation has already been cleared.
    }
  });
  close.addEventListener('click', () => dialog.close());
  minimize.addEventListener('click', () => dialog.close());
  maximize.addEventListener('click', () => {
    large = !large;
    dialog.classList.add('assistant-engaged');
    dialog.classList.toggle('assistant-maximized', large);
    maximize.setAttribute('aria-pressed', String(large));
    maximize.setAttribute('aria-label', large ? copy[language].restore : copy[language].maximize);
  });

  function updateLauncher() {
    if (!launcherButton) return;
    launcherButton.toggleAttribute('data-assistant-unread', unread);
    launcherButton.setAttribute('aria-expanded', String(dialog.open));
    launcherButton.setAttribute('aria-label', dialog.open ? "Close Rao's AI Assistant"
      : "Open Rao's AI Assistant" + (unread ? ` · ${copy[language].unread}` : ''));
  }
  dialog.addEventListener('keydown', event => {
    if (!(event.target instanceof Element)) return;
    const inCompletions = completions.contains(event.target);
    if (event.key === 'Escape' && !completions.hidden && (event.target === input || inCompletions)) {
      event.preventDefault();
      completions.hidden = true;
      if (inCompletions) input.focus();
      return;
    }
    if (inCompletions && ['ArrowUp', 'ArrowDown'].includes(event.key)) {
      event.preventDefault();
      const buttons = [...completions.querySelectorAll('button')];
      const position = buttons.findIndex(button => button === document.activeElement);
      const next = position + (event.key === 'ArrowDown' ? 1 : -1);
      (buttons[next] || input).focus();
      return;
    }
    if (event.key === 'Escape' && dialog.classList.contains('assistant-preview') && !event.defaultPrevented) {
      event.preventDefault();
      dialog.close();
    }
  });

  return {
    open(launcher, { automatic, onClose }) {
      if (dialog.open) return;
      launcherButton = launcher;
      unread = false;
      welcome.open = !window.matchMedia('(max-width: 475px)').matches;
      let observer;
      let dismissedPassively = false;
      function dismissIdlePreview() {
        if (!dialog.open || dialog.classList.contains('assistant-engaged') || dialog.contains(document.activeElement)) return;
        dismissedPassively = true;
        dialog.close();
      }
      dialog.addEventListener('close', () => {
        observer?.disconnect();
        window.removeEventListener('hashchange', dismissIdlePreview);
        updateLauncher();
        if (!dismissedPassively) {
          onClose();
          launcher.focus({ preventScroll: true });
        }
      }, { once: true });
      dialog.classList.toggle('assistant-preview', automatic);
      dialog.classList.remove('assistant-engaged');
      if (automatic) {
        // Show the modeless panel without changing the browser's sequential focus starting point.
        dialog.setAttribute('open', '');
        window.addEventListener('hashchange', dismissIdlePreview);
        const hero = document.getElementById('home');
        if (hero && 'IntersectionObserver' in window) {
          observer = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) dismissIdlePreview();
          });
          observer.observe(hero);
        }
      } else {
        dialog.showModal();
        title.focus();
      }
      launcher.setAttribute('aria-controls', dialog.id);
      updateLauncher();
      trackAssistant('assistant_open');
      scrollToEnd();
    },
    close() {
      if (!dialog.open) return false;
      dialog.close();
      return true;
    },
  };
}
