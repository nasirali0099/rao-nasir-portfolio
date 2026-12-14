export const draftKey = 'portfolio-inquiry-draft';
const draftLifetime = 30 * 60_000;

const roleFields = [
  { label: 'What position are you hiring for?', key: 'Position', max: 150 },
  { label: 'What is the working arrangement?', key: 'Work arrangement', options: ['Remote', 'Hybrid', 'On-site', 'To be discussed'] },
  { label: 'What is the employment type?', key: 'Employment type', options: ['Full-time', 'Part-time', 'Contract-based', 'To be discussed'] },
  { label: 'What is the company name?', key: 'Company', max: 120 },
  { label: 'How would you prefer Rao to contact you?', key: 'Preferred contact', max: 200 },
];

const clientFields = [
  { label: 'What type of project do you need?', key: 'Project type', max: 200 },
  { label: 'Is this a new or existing application?', key: 'Application', options: ['New application', 'Existing application', 'To be discussed'] },
  { label: 'What technologies are required?', key: 'Technologies', max: 220 },
  { label: 'What is your estimated budget?', key: 'Budget', max: 100 },
  { label: 'What is your expected timeline?', key: 'Timeline', max: 120 },
  { label: 'How can Rao contact you?', key: 'Preferred contact', max: 200 },
];

export const leadSteps = { recruiter: roleFields, client: clientFields };

export function formatLead(flow, fields) {
  const title = flow === 'recruiter' ? 'Recruiter inquiry' : 'Project inquiry';
  const body = leadSteps[flow].map(({ key }) => `${key}: ${fields.get(key)}`).join('\n');
  return `${title}\n\n${body}`;
}

export function storeLeadDraft(description, type, storage = sessionStorage, now = Date.now()) {
  storage.setItem(draftKey, JSON.stringify({ description, type, expires: now + draftLifetime }));
}

export function takeLeadDraft(storage = sessionStorage, now = Date.now()) {
  try {
    const raw = storage.getItem(draftKey);
    storage.removeItem(draftKey);
    if (!raw || raw.length > 9000) return null;
    const draft = JSON.parse(raw);
    const validType = ['Full-time role', 'Contract engagement', 'Other', 'Freelance project'].includes(draft?.type);
    if (validType && draft.expires >= now && typeof draft.description === 'string' && draft.description.length >= 20 && draft.description.length <= 4000) return draft;
  } catch {
    // The contact form is still usable when storage is unavailable.
  }
  return null;
}

/** @typedef {import('./assistant-search.js').Knowledge} Knowledge */

/** @param {HTMLElement} panel @param {Knowledge} knowledge @param {(container: HTMLElement, links: Knowledge['actions'], language: 'en') => void} renderLinks @param {(name: string) => void} track */
export function createLeadFlow(panel, knowledge, renderLinks, track) {
  let flow;
  let step;
  const values = new Map();

  function stop() {
    values.clear();
    panel.replaceChildren();
    panel.hidden = true;
  }

  function button(label, action, primary = false) {
    const control = document.createElement('button');
    control.type = 'button';
    control.className = primary ? 'button button-primary' : 'button button-outline';
    control.textContent = label;
    control.addEventListener('click', action);
    return control;
  }

  function navigation() {
    const actions = document.createElement('div');
    actions.className = 'assistant-lead-actions';
    actions.append(button('Cancel draft', () => {
      stop();
      /** @type {HTMLElement} */ (panel.closest('dialog').querySelector('[data-lead-starter] button')).focus();
    }));
    if (step > 0) actions.append(button('Back', () => { step--; render(); }));
    return actions;
  }

  function renderReview(heading) {
    heading.textContent = 'Review your draft';
    const summary = document.createElement('textarea');
    summary.readOnly = true;
    summary.rows = 7;
    summary.setAttribute('aria-label', 'Inquiry draft');
    summary.value = formatLead(flow, values);
    const note = document.createElement('p');
    note.textContent = 'Your draft is ready to review. Use a contact option below when you’re ready.';
    const actions = navigation();
    actions.append(button('Continue to Contact', () => {
      try {
        const employment = values.get('Employment type');
        const type = flow === 'client' ? 'Freelance project' : employment === 'Full-time' ? 'Full-time role' : employment === 'Contract-based' ? 'Contract engagement' : 'Other';
        storeLeadDraft(summary.value, type);
        location.assign('/contact/?draft=assistant#contact');
      } catch {
        note.textContent = 'Copy this draft into the contact form, or open an email or WhatsApp draft.';
        summary.focus();
        summary.select();
      }
    }, true), button('Open email draft', () => {
      track('assistant_contact_click');
      location.assign(`mailto:${knowledge.email}?subject=${encodeURIComponent(flow === 'client' ? 'Project inquiry' : 'Role inquiry')}&body=${encodeURIComponent(summary.value)}`);
    }), button('Open WhatsApp draft', () => {
      const destination = new URL(knowledge.whatsapp);
      destination.searchParams.set('text', summary.value);
      track('assistant_contact_click');
      window.open(destination.href, '_blank', 'noopener,noreferrer');
    }));
    if (flow === 'recruiter') {
      const resources = document.createElement('div');
      resources.className = 'assistant-answer-links';
      renderLinks(resources, knowledge.recruiter, 'en');
      panel.append(note, summary, actions, resources);
    } else panel.append(note, summary, actions);
    heading.focus();
  }

  function render() {
    const steps = leadSteps[flow];
    const heading = document.createElement('h3');
    heading.tabIndex = -1;
    panel.replaceChildren(heading);
    if (step === steps.length) {
      renderReview(heading);
      return;
    }
    heading.textContent = `${flow === 'recruiter' ? 'Recruiter inquiry' : 'Project inquiry'} · Step ${step + 1} of ${steps.length}`;
    const item = steps[step];
    const form = document.createElement('form');
    form.method = 'dialog';
    const label = document.createElement('label');
    label.htmlFor = 'assistant-lead-field';
    label.textContent = item.label;
    const field = item.options ? document.createElement('select') : document.createElement('input');
    field.id = label.htmlFor;
    field.required = true;
    if (field instanceof HTMLSelectElement) {
      for (const choice of ['', ...item.options]) field.add(new window.Option(choice || 'Choose an option', choice));
    } else {
      field.maxLength = item.max;
      field.autocomplete = 'off';
    }
    field.value = values.get(item.key) || '';
    field.addEventListener('input', () => field.setCustomValidity(''));
    const actions = navigation();
    const next = document.createElement('button');
    next.className = 'button button-primary';
    next.type = 'submit';
    next.textContent = step + 1 === steps.length ? 'Review draft' : 'Next';
    actions.append(next);
    form.append(label, field, actions);
    form.addEventListener('submit', event => {
      event.preventDefault();
      const value = field.value.trim();
      if (!value) {
        field.setCustomValidity('Enter a response to continue.');
        field.reportValidity();
        return;
      }
      values.set(item.key, value);
      step++;
      render();
    });
    panel.append(form);
    field.focus();
  }

  return {
    stop,
    start(kind) {
      flow = kind;
      step = 0;
      values.clear();
      panel.hidden = false;
      if (flow === 'client') track('assistant_project_start');
      render();
    },
  };
}
