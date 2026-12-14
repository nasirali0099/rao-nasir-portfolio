import { setupGuidedInquiry, setupProjectBrief, setupRecommendations } from './inquiry-tools.js';

export function setupContact(form) {
  const button = form.querySelector('button[type="submit"]');
  const status = form.querySelector('[data-form-status]');
  let lastSubmission;
  let requestId;
  const recommend = setupRecommendations(document.querySelector('[data-relevant-work]'));
  const { selectType, refresh } = setupGuidedInquiry(form, recommend);
  setupProjectBrief(form, selectType, recommend);

  function setStatus(message, error = false) {
    status.textContent = message;
    status.dataset.state = error ? 'error' : 'normal';
  }

  function fieldError(name, message) {
    const input = form.elements.namedItem(name);
    const error = document.getElementById(`lead-${name}-error`);
    if (!input || !error) return;
    error.textContent = message;
    if (message) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  }

  form.addEventListener('input', event => fieldError(event.target.name, ''));
  form.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.isComposing && event.target instanceof Element && event.target.matches('input')) event.preventDefault();
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (button.disabled) return;
    for (const input of form.querySelectorAll('[aria-invalid]')) fieldError(input.name, '');

    const data = Object.fromEntries(new FormData(form));
    const short = ['name', 'description'].find(name => String(data[name] ?? '').trim().length < form.elements.namedItem(name).minLength);
    if (short) {
      fieldError(short, 'Please add more detail to this field.');
      form.elements.namedItem(short).focus();
      setStatus('Check the highlighted field and try again.', true);
      return;
    }

    const serialized = JSON.stringify(data);
    if (serialized !== lastSubmission) {
      requestId = crypto.randomUUID?.();
      lastSubmission = serialized;
    }
    button.disabled = true;
    setStatus('Sending your inquiry…');
    try {
      const response = await fetch(form.action, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...data, requestId }), signal: AbortSignal.timeout(28000),
      });
      const result = await response.json();
      const retryAfter = Number(response.headers.get('Retry-After'));
      const wait = [409, 429].includes(response.status) && retryAfter > 0
        ? ` Try again in about ${Math.ceil(retryAfter / 60)} min.` : '';
      const edited = JSON.stringify(Object.fromEntries(new FormData(form))) !== serialized;
      if (response.ok) {
        if (!edited) {
          form.reset();
          refresh();
        }
        setStatus(edited ? `${result.message} Your latest edits are still here as a draft.` : result.message);
        lastSubmission = null;
        document.dispatchEvent(new Event('portfolio-inquiry-sent'));
      } else if (edited && result.errors) {
        setStatus('The submitted draft needs changes. Review your current draft and send it again.', true);
      } else {
        setStatus(result.message + wait, true);
        if (!result.errors) return;
        const errors = Object.entries(result.errors);
        for (const [name, message] of errors) fieldError(name, message);
        form.elements.namedItem(errors[0]?.[0])?.focus();
      }
    } catch {
      setStatus('I couldn’t confirm delivery. Try again, or use the email link to reach me directly.', true);
    } finally {
      button.disabled = false;
    }
  });

  const query = new URLSearchParams(location.search);
  selectType(query.get('service'));
  if (query.get('draft') === 'assistant') {
    import('./assistant-leads.js').then(({ takeLeadDraft }) => {
      const draft = takeLeadDraft();
      const description = form.querySelector('textarea');
      if (!draft || description.value) return;
      selectType(draft.type);
      description.value = draft.description;
      setStatus('Draft added. Review it, enter your name and email, and select Send inquiry when ready.');
    }).catch(() => {});
  }
  for (const link of document.querySelectorAll('a[data-project-type]')) {
    link.addEventListener('click', () => {
      selectType(link.getAttribute('data-project-type'));
      fieldError('type', '');
    });
  }
}
