import { test } from 'node:test';
import assert from 'node:assert/strict';
import { draftKey, formatLead, leadSteps, storeLeadDraft, takeLeadDraft } from '../assets/assistant-leads.js';

test('formats an ordered review draft and consumes the local transfer exactly once', () => {
  assert.equal(leadSteps.recruiter.length, 5);
  assert.equal(leadSteps.client.length, 6);
  const values = new Map(leadSteps.client.map(({ key }, index) => [key, 'Value ' + index]));
  const draft = formatLead('client', values);
  assert.match(draft, /Project inquiry\n\nProject type: Value 0/);
  assert.match(draft, /Preferred contact: Value 5$/);
  const local = new Map();
  const storage = { getItem: key => local.get(key), setItem: (key, value) => local.set(key, value), removeItem: key => local.delete(key) };
  storeLeadDraft(draft, 'Freelance project', storage, 100);
  assert.equal(takeLeadDraft(storage, 200).description, draft);
  assert.equal(takeLeadDraft(storage, 200), null);
  storeLeadDraft(draft, 'Freelance project', storage, 100);
  assert.equal(takeLeadDraft(storage, 60 * 60_000), null);
  assert.equal(local.has(draftKey), false);
});
