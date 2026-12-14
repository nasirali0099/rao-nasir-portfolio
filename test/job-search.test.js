import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { reviewLead } from '../tools/job-search/review-leads.js';

const lead = {
  company: 'Example Employer',
  role: 'Senior Laravel Developer',
  job_url: 'https://example.test/careers/demo',
  eligibility: 'Pakistan eligible',
  eligibility_checked_on: '2026-12-14',
  eligibility_evidence: 'Example posting explicitly lists Pakistan.',
  work_authorization: 'Example employer confirmed that local work authorization is not required.',
  work_authorization_verified: true,
  remote_region: 'Remote from Pakistan',
  employment_type: 'Full-time',
  status: 'Apply',
  required_skills: ['PHP', 'FinTech', 'Payments', 'REST APIs', 'Vue.js', 'SaaS'],
};

test('weights core skills and verified remote eligibility ahead of secondary skills', () => {
  const result = reviewLead(lead);
  assert.deepEqual(result.errors, []);
  assert.equal(result.score, 77);
  assert.equal(result.eligibilityVerified, true);
  const secondary = reviewLead({
    ...lead,
    role: 'Platform Engineer',
    required_skills: ['OpenAI', 'Docker', 'AWS', 'TypeScript', 'Python', 'market data'],
    eligibility: 'Unknown / verify',
    status: 'Discovered',
  });
  assert.deepEqual(secondary.errors, []);
  assert.equal(secondary.score, 13);
  assert.equal(secondary.eligibilityVerified, false);
});

test('requires dated employer evidence and authorization before an application status', () => {
  for (const unavailable of [
    { eligibility: 'Unknown / verify' }, { eligibility: 'Region restricted' }, { eligibility: 'US-only' },
    { eligibility_checked_on: '' }, { eligibility_checked_on: '2026-02-30' },
    { eligibility_evidence: '' }, { work_authorization: '' }, { work_authorization_verified: false },
  ]) {
    for (const status of ['Apply', 'Applied']) {
      assert.match(reviewLead({ ...lead, ...unavailable, status }).errors.join(' '), /Before using/);
    }
  }
  const remoteOnly = reviewLead({ ...lead, role: 'Remote Laravel Developer', eligibility: 'Unknown / verify', status: 'Discovered' });
  assert.equal(remoteOnly.eligibilityVerified, false);
  assert.equal(remoteOnly.score, 65);
  assert.deepEqual(remoteOnly.errors, []);
});

test('contractor eligibility requires confirmation for Pakistan and a contractor arrangement', () => {
  const contractor = { ...lead, eligibility: 'International contractor possible', employment_type: 'Contract' };
  assert.match(reviewLead(contractor).errors.join(' '), /confirm the employer can contract/);
  const confirmed = { ...contractor, international_contractor_eligibility: 'Confirmed for Pakistan' };
  assert.deepEqual(reviewLead(confirmed).errors, []);
  assert.match(reviewLead({ ...confirmed, employment_type: 'Full-time' }).errors.join(' '), /contract or freelance/);
});

test('nice-to-have skills only add a boost and private notes never affect the score', () => {
  const base = reviewLead({ ...lead, required_skills: [] });
  const enhanced = reviewLead({ ...lead, required_skills: [], nice_to_have_skills: ['PHP'] });
  assert.deepEqual(base.errors, []);
  assert.deepEqual(enhanced.errors, []);
  assert.equal(enhanced.score - base.score, 5);
  assert.equal(reviewLead({ ...lead, required_skills: [], notes: 'Docker AWS Python trading' }).score, base.score);
});

test('CLI reviews a local list without including private fields in its output', async t => {
  const directory = await mkdtemp(join(tmpdir(), 'job-review-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const file = join(directory, 'leads.json');
  await writeFile(file, JSON.stringify([
    { ...lead, notes: 'PRIVATE-NOTE', contact: 'personal@example.test' },
    { ...lead, role: 'Unverified job', eligibility: 'Unknown / verify' },
  ]));
  const cli = fileURLToPath(new URL('../tools/job-search/review-leads.js', import.meta.url));
  const result = spawnSync(process.execPath, [cli, file], { encoding: 'utf8' });
  assert.equal(result.status, 1);
  assert.match(result.stdout, /Senior Laravel Developer/);
  assert.match(result.stderr, /Lead 2 — Before using Apply/);
  assert.doesNotMatch(result.stdout + result.stderr, /PRIVATE-NOTE|personal@example\.test|example\.test\/careers/);
});
