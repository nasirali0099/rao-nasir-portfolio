export function setupContact(form) {
  const button = form.querySelector('button[type="submit"]');
  const status = form.querySelector('[data-form-status]');
  let lastSubmission;
  let requestId;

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
      setStatus(result.message + wait, !response.ok);
      if (response.ok) {
        form.reset();
        lastSubmission = null;
        document.dispatchEvent(new Event('portfolio-inquiry-sent'));
      } else if (result.errors) {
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

  const formType = form.elements.namedItem('type');
  const requestedType = new URLSearchParams(location.search).get('service');
  if (formType instanceof HTMLSelectElement && [...formType.options].some(option => option.value === requestedType)) {
    formType.value = requestedType;
  }
  for (const link of document.querySelectorAll('a[data-project-type]')) {
    link.addEventListener('click', () => {
      const select = form.elements.namedItem('type');
      const type = link.getAttribute('data-project-type');
      if (select instanceof HTMLSelectElement && [...select.options].some(option => option.value === type)) {
        select.value = type;
        fieldError('type', '');
      }
    });
  }
}
