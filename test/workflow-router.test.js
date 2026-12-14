import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import test from 'node:test';
import { maxSampleLength, routeWorkflow, workflows } from '../assets/workflow-router.js';
import { build } from '../scripts/build.js';

test('routes all five workflow examples deterministically with structured results', () => {
  for (const workflow of workflows) {
    const result = routeWorkflow(workflow.id, workflow.example);
    assert.deepEqual(routeWorkflow(workflow.id, workflow.example), result);
    assert.equal(result.mode, 'deterministic');
    assert.equal(result.category, workflow.label);
    assert.equal(result.validationStatus, 'Passed');
    assert.deepEqual(Object.keys(result.fields), workflow.fields);
    assert.ok(result.recommendedAction);
    assert.equal(result.humanReview, workflow.id !== 'internal');
  }
  assert.equal(routeWorkflow('support', 'Priority: Normal\nIssue: Sample ticket').humanReview, false);
});

test('validates missing, repeated, and unsupported fields before recommending a workflow', () => {
  assert.equal(routeWorkflow('invalid', 'some text').field, 'workflow');
  const missing = routeWorkflow('document', 'Reference: DEMO-4');
  assert.equal(missing.validationStatus, 'Needs correction');
  assert.deepEqual(missing.issues, ['Add a value for document type.']);
  assert.ok(missing.humanReview);
  const invalid = routeWorkflow('support', 'Issue: Sample\nPriority: urgent\nPriority: high\nUnknown: not extracted');
  assert.deepEqual(invalid.fields, { issue: 'Sample' });
  assert.deepEqual(invalid.issues, ['Choose low, normal, high for priority.', 'Use one line for priority.']);
  assert.ok(invalid.humanReview);
  const blank = routeWorkflow('internal', 'Task:\nOwner: Operations');
  assert.deepEqual(blank.issues, ['Add a value for task.']);
  const oversizedField = routeWorkflow('internal', 'Task: ' + 'x'.repeat(121) + '\nOwner: Operations');
  assert.deepEqual(oversizedField.issues, ['Use 120 characters or fewer for task.']);
});

test('rejects empty and whitespace-only samples', () => {
  for (const sample of ['', ' \n\t']) {
    assert.deepEqual(routeWorkflow('support', sample), {
      error: 'Enter sample text or use the example.', field: 'sample',
    });
  }
});

test('enforces the sample limit before parsing and accepts exactly the limit', () => {
  const example = workflows[0].example;
  const sample = example.padEnd(maxSampleLength, ' ');
  assert.equal(routeWorkflow('support', sample).validationStatus, 'Passed');
  assert.deepEqual(routeWorkflow('support', sample + ' '), {
    error: 'Use 1,200 characters or fewer.', field: 'sample',
  });
});

test('generated router has native keyboard controls and runs with server access disabled', async t => {
  const directory = await mkdtemp(join(tmpdir(), 'portfolio-router-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const output = join(directory, 'dist');
  await build({ output, staging: join(directory, 'staging'), env: {} });

  const aiPage = await readFile(join(output, 'services/ai-integration/index.html'), 'utf8');
  const form = aiPage.match(/<form\b[^>]*\bdata-workflow-router\b[\s\S]+?<\/form>/)?.[0];
  assert.ok(form);
  assert.match(aiPage, /Portfolio demo — deterministic mode\./);
  assert.match(form, /<fieldset disabled>/);
  assert.match(form, /<label for="router-workflow">Workflow<\/label>\s*<select id="router-workflow"/);
  assert.match(form, /<label for="router-sample">Sample text<\/label>[\s\S]*<textarea id="router-sample"[^>]*aria-describedby="router-help router-example router-status"[^>]*required maxlength="1200"/);
  assert.match(form, /<button[^>]+type="submit">Route sample<\/button>/);
  assert.match(form, /<button[^>]+type="button" data-use-example>Use example<\/button>/);
  assert.match(form, /role="status" id="router-status"/);
  assert.doesNotMatch(form, /\s(?:tabindex|name|action|method|formaction)=/);
  assert.match(aiPage, /href="\/contact\/\?service=AI%20Integration%20%26%20Automation#contact"/);
  assert.match(await readFile(join(output, 'contact/index.html'), 'utf8'), /<option>AI Integration &amp; Automation<\/option>/);

  const [, versionedPath] = aiPage.match(/src="\/(assets\/v\/[^/]+)\/script\.js"/);
  const browserEntry = await readFile(join(output, versionedPath, 'script.js'), 'utf8');
  assert.match(browserEntry, /import\('\.\/workflow-router\.js'\)/);
  const fetchSpy = t.mock.method(globalThis, 'fetch', () => {
    throw new Error('Network unavailable');
  });
  const { routeWorkflow: builtRouter } = await import(pathToFileURL(join(output, versionedPath, 'workflow-router.js')).href);
  assert.deepEqual(builtRouter('payment', workflows.find(workflow => workflow.id === 'payment').example), {
    mode: 'deterministic',
    category: 'Payment-operations note',
    fields: { transaction: 'DEMO-TXN-42', event: 'chargeback' },
    recommendedAction: 'Prepare a payment-operations review task with the reference and event type.',
    validationStatus: 'Passed',
    humanReview: true,
    issues: [],
  });
  assert.equal(fetchSpy.mock.callCount(), 0);
});
