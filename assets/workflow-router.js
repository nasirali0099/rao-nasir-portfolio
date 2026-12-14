export const maxSampleLength = 1200;

export const workflows = [
  {
    id: 'support', label: 'Support request', fields: ['issue', 'priority'],
    choices: { priority: ['low', 'normal', 'high'] },
    example: 'Issue: The demo dashboard does not load\nPriority: high',
    action: 'Draft a support ticket and suggest the support queue.',
  },
  {
    id: 'document', label: 'Document extraction', fields: ['document type', 'reference'],
    choices: { 'document type': ['invoice', 'receipt', 'other'] },
    example: 'Document type: invoice\nReference: DEMO-INV-24',
    action: 'Prepare an extraction draft for a reviewer to compare with the original document.',
    review: true,
  },
  {
    id: 'lead', label: 'Lead qualification', fields: ['company', 'need'],
    example: 'Company: Example Studio\nNeed: Route product inquiries to the right team',
    action: 'Prepare an intake summary for the sales team to review.',
    review: true,
  },
  {
    id: 'payment', label: 'Payment-operations note', fields: ['transaction', 'event'],
    choices: { event: ['refund', 'chargeback', 'settlement'] },
    example: 'Transaction: DEMO-TXN-42\nEvent: chargeback',
    action: 'Prepare a payment-operations review task with the reference and event type.',
    review: true,
  },
  {
    id: 'internal', label: 'Internal workflow', fields: ['task', 'owner'],
    example: 'Task: Review the sample weekly report\nOwner: Operations',
    action: 'Prepare a draft task for the named owner.',
  },
];

/** @param {string} workflowId @param {string} sample */
export function routeWorkflow(workflowId, sample) {
  const workflow = workflows.find(item => item.id === workflowId);
  if (!workflow) return { error: 'Select a workflow.', field: 'workflow' };
  if (sample.length > maxSampleLength) return { error: `Use ${maxSampleLength.toLocaleString('en-US')} characters or fewer.`, field: 'sample' };
  if (!sample.trim()) return { error: 'Enter sample text or use the example.', field: 'sample' };

  const fields = {};
  const issues = [];
  const seen = new Set();
  for (const line of sample.split(/\r?\n/)) {
    const separator = line.indexOf(':');
    if (separator < 0) continue;
    const key = line.slice(0, separator).trim().toLowerCase();
    if (!workflow.fields.includes(key)) continue;
    if (seen.has(key)) {
      issues.push(`Use one line for ${key}.`);
      continue;
    }
    seen.add(key);
    const value = line.slice(separator + 1).trim();
    if (!value) {
      issues.push(`Add a value for ${key}.`);
      continue;
    }
    if (value.length > 120) {
      issues.push(`Use 120 characters or fewer for ${key}.`);
      continue;
    }
    const choices = workflow.choices?.[key];
    if (choices && !choices.includes(value.toLowerCase())) {
      issues.push(`Choose ${choices.join(', ')} for ${key}.`);
      continue;
    }
    fields[key] = choices ? value.toLowerCase() : value;
  }

  for (const key of workflow.fields) {
    if (!seen.has(key)) issues.push(`Add a value for ${key}.`);
  }

  const humanReview = Boolean(issues.length || workflow.review || fields.priority === 'high');
  return {
    mode: 'deterministic',
    category: workflow.label,
    fields,
    recommendedAction: issues.length ? 'Complete or correct the sample fields before routing.' : workflow.action,
    validationStatus: issues.length ? 'Needs correction' : 'Passed',
    humanReview,
    issues,
  };
}

/** @param {HTMLFormElement} form */
export function setupWorkflowRouter(form) {
  const controls = form.querySelector('fieldset');
  const workflow = form.querySelector('select');
  const sample = form.querySelector('textarea');
  const hint = form.querySelector('[data-router-example]');
  const example = form.querySelector('[data-use-example]');
  const feedback = form.querySelector('[data-router-status]');
  const result = /** @type {HTMLElement} */ (form.querySelector('[data-router-result]'));
  const category = result.querySelector('[data-router-category]');
  const extracted = result.querySelector('[data-router-fields]');
  const action = result.querySelector('[data-router-action]');
  const validation = result.querySelector('[data-router-validation]');
  const review = result.querySelector('[data-router-review]');
  const issues = result.querySelector('[data-router-issues]');

  function clearFeedback() {
    workflow.removeAttribute('aria-invalid');
    sample.removeAttribute('aria-invalid');
    feedback.textContent = '';
    result.hidden = true;
  }

  workflow.addEventListener('change', () => {
    clearFeedback();
    hint.textContent = workflows.find(item => item.id === workflow.value).example;
  });
  sample.addEventListener('input', clearFeedback);
  example.addEventListener('click', () => {
    clearFeedback();
    sample.value = workflows.find(item => item.id === workflow.value).example;
    sample.focus();
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    clearFeedback();
    const routed = routeWorkflow(workflow.value, sample.value);
    if (routed.error) {
      const invalid = routed.field === 'workflow' ? workflow : sample;
      feedback.textContent = routed.error;
      invalid.setAttribute('aria-invalid', 'true');
      invalid.focus();
      return;
    }
    category.textContent = routed.category;
    extracted.textContent = JSON.stringify(routed.fields, null, 2);
    action.textContent = routed.recommendedAction;
    validation.textContent = routed.validationStatus;
    review.textContent = routed.humanReview ? 'Yes' : 'No';
    issues.textContent = routed.issues.join(' ');
    result.hidden = false;
    feedback.textContent = `${routed.category}. Validation: ${routed.validationStatus}. Human review: ${review.textContent}.`;
  });
  controls.disabled = false;
  feedback.textContent = '';
}
