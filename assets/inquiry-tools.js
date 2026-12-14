import { briefTypes, formatBrief, inquiryOptions } from './inquiry-options.js';

/** @param {HTMLElement | null} panel */
export function setupRecommendations(panel) {
  if (!panel) return () => {};
  const select = panel.querySelector('select');
  const groups = panel.querySelectorAll('[data-work-topic]');
  const status = panel.querySelector('[data-work-status]');
  function show(topic) {
    select.value = topic;
    for (const group of groups) {
      /** @type {HTMLElement} */ (group).hidden = group.getAttribute('data-work-topic') !== topic;
    }
    const selected = select.selectedOptions[0];
    status.textContent = select.value && selected ? `Links shown for ${selected.textContent}.` : '';
  }
  select.addEventListener('change', () => show(select.value));
  panel.hidden = false;
  return show;
}

/** @param {HTMLFormElement} form @param {(topic: string) => void} recommend */
export function setupGuidedInquiry(form, recommend) {
  const guide = /** @type {HTMLElement} */ (form.querySelector('[data-inquiry-guide]'));
  const goal = guide.querySelector('select');
  const goalField = /** @type {HTMLElement} */ (goal.closest('.form-field'));
  const toggle = guide.querySelector('button');
  const details = form.querySelector('fieldset');
  const typeField = /** @type {HTMLElement} */ (form.querySelector('[data-lead-field="type"]'));
  const type = typeField.querySelector('select');
  const budgetField = /** @type {HTMLElement} */ (form.querySelector('[data-lead-field="budget"]'));
  const budget = budgetField.querySelector('select');
  const description = form.querySelector('textarea');
  const label = description.labels[0];
  const help = /** @type {HTMLElement} */ (form.querySelector('#lead-description-help'));
  let guided = true;

  function update() {
    const choice = guided && inquiryOptions.find(option => option.type === goal.value);
    const showDetails = !guided || Boolean(choice);
    if (choice) type.value = choice.type;
    goalField.hidden = !guided;
    goal.disabled = !guided;
    details.hidden = !showDetails;
    details.disabled = !showDetails;
    typeField.hidden = Boolean(choice && choice.type !== 'Other');
    const role = type.value === 'Full-time role';
    budgetField.hidden = role;
    budget.disabled = role;
    label.textContent = choice ? choice.detail : 'Project description';
    help.hidden = !choice;
    help.textContent = choice ? choice.prompt : '';
    description.setAttribute('aria-describedby', choice ? 'lead-description-help lead-description-error' : 'lead-description-error');
    toggle.textContent = guided ? 'Use the standard form' : 'Use guided inquiry';
    toggle.setAttribute('aria-expanded', String(showDetails));
    const topic = choice?.topic || briefTypes.find(project => project.type === type.value && project.type !== 'Other')?.topic;
    if (topic) recommend(topic);
  }

  function selectType(requestedType) {
    if (!Array.from(type.options).some(option => option.value === requestedType) || !requestedType) return;
    type.value = requestedType;
    guided = inquiryOptions.some(option => option.type === requestedType);
    goal.value = guided ? requestedType : '';
    update();
  }

  goal.addEventListener('change', () => {
    type.value = goal.value;
    update();
  });
  type.addEventListener('change', () => {
    if (guided && goal.value === 'Other' && type.value !== 'Other') selectType(type.value);
    else update();
  });
  toggle.addEventListener('click', () => {
    guided = !guided;
    if (guided) {
      goal.value = inquiryOptions.some(option => option.type === type.value) ? type.value : '';
    }
    update();
    if (guided) goal.focus();
  });

  update();
  guide.hidden = false;
  return { selectType, refresh: update };
}

/** @param {HTMLFormElement} contact @param {(type: string) => void} selectType @param {(topic: string) => void} recommend */
export function setupProjectBrief(contact, selectType, recommend) {
  const builder = document.querySelector('details[data-project-brief]');
  if (!(builder instanceof HTMLDetailsElement)) return;
  const form = builder.querySelector('form');
  const result = /** @type {HTMLElement} */ (builder.querySelector('[data-brief-result]'));
  const output = /** @type {HTMLTextAreaElement} */ (builder.querySelector('#brief-output'));
  const status = builder.querySelector('[data-brief-status]');
  const objective = /** @type {HTMLTextAreaElement} */ (form.querySelector('#brief-objective'));
  const description = contact.querySelector('textarea');
  const budget = /** @type {HTMLSelectElement} */ (contact.querySelector('#lead-budget'));
  let draft;

  form.addEventListener('input', () => {
    result.hidden = true;
    draft = undefined;
    status.textContent = '';
    objective.removeAttribute('aria-invalid');
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const values = new FormData(form);
    const project = briefTypes[Number(values.get('type'))];
    const goal = String(values.get('objective')).trim();
    if (!goal) {
      status.textContent = 'Enter an objective for the brief.';
      objective.setAttribute('aria-invalid', 'true');
      objective.focus();
      return;
    }
    const band = String(values.get('budget') || '');
    const text = formatBrief({
      project: project.label, objective: goal, budget: band, stack: String(values.get('stack') || ''),
      integrations: String(values.get('integrations') || ''), timeline: String(values.get('timeline') || ''),
      notes: String(values.get('notes') || ''),
    });
    draft = { ...project, budget: band, text };
    output.value = text;
    result.hidden = false;
    status.textContent = 'Brief ready to copy or add to your inquiry.';
    document.dispatchEvent(new Event('portfolio-brief-complete'));
    if (project.topic) recommend(project.topic);
  });
  builder.querySelector('[data-copy-brief]').addEventListener('click', async () => {
    if (!draft) return;
    try {
      await navigator.clipboard.writeText(draft.text);
      status.textContent = 'Brief copied.';
    } catch {
      output.focus();
      output.select();
      status.textContent = 'The brief is selected. Use your device’s Copy command.';
    }
  });
  builder.querySelector('[data-continue-brief]').addEventListener('click', () => {
    if (!draft) return;
    const current = description.value.trimEnd();
    const combined = current === draft.text || current.endsWith('\n\n' + draft.text)
      ? current : [current, draft.text].filter(Boolean).join('\n\n');
    if (combined.length > description.maxLength) {
      status.textContent = 'The brief and existing inquiry are too long to combine. Copy the brief or shorten your inquiry.';
      return;
    }
    selectType(draft.type);
    description.value = combined;
    if (!budget.value && draft.budget) budget.value = draft.budget;
    description.dispatchEvent(new Event('input', { bubbles: true }));
    if (draft.topic) recommend(draft.topic);
    status.textContent = 'Brief added to the inquiry.';
    description.focus();
  });
  builder.hidden = false;
}
