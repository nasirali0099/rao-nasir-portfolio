import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const eligibilityValues = [
  'Worldwide', 'Pakistan eligible', 'International contractor possible',
  'Region restricted', 'US-only', 'Unknown / verify',
];
const applicationStatuses = ['Apply', 'Applied', 'Follow up', 'Interview', 'Offer'];
const statuses = ['Discovered', 'Verify eligibility', ...applicationStatuses, 'Closed'];
const eligible = new Set(['Worldwide', 'Pakistan eligible', 'International contractor possible']);
const matchRules = [
  { label: 'Laravel', pattern: /\blaravel\b/i, field: 'laravel_relevance', points: 14 },
  { label: 'PHP', pattern: /\bphp\b/i, points: 10 },
  { label: 'FinTech', pattern: /\bfin[\s-]?tech\b/i, field: 'fintech_relevance', points: 9 },
  { label: 'Payments', pattern: /\b(?:payments?|stripe|chargebacks?)\b/i, field: 'payments_relevance', points: 9 },
  { label: 'REST APIs', pattern: /\brest(?:ful)?\b/i, points: 8 },
  { label: 'Vue', pattern: /\bvue(?:\.js)?\b/i, field: 'vue_relevance', points: 8 },
  { label: 'SaaS', pattern: /\bsaas\b/i, points: 7 },
  { label: 'AI integration', pattern: /\b(?:openai|llms?|genai|ai[\s-]+(?:integration|automation|applications?))\b/i, field: 'ai_relevance', points: 3 },
  { label: 'Docker', pattern: /\bdocker\b/i, points: 2 },
  { label: 'AWS', pattern: /\baws\b/i, points: 2 },
  { label: 'TypeScript', pattern: /\btypescript\b/i, points: 2 },
  { label: 'Python', pattern: /\bpython\b/i, points: 2 },
  { label: 'Market data or trading', pattern: /\b(?:market[\s-]+data|trading|broker\s+apis?)\b/i, field: 'trading_relevance', points: 2 },
];

const filled = value => typeof value === 'string' && Boolean(value.trim());

function validDate(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
    && new Date(value + 'T00:00:00Z').toJSON()?.slice(0, 10) === value;
}

function eligibilityIssues(lead) {
  const issues = [];
  if (!eligible.has(lead.eligibility)) issues.push('confirm eligibility for applicants based in Pakistan');
  if (lead.eligibility === 'International contractor possible'
    && (lead.international_contractor_eligibility !== 'Confirmed for Pakistan'
      || !['Contract', 'Freelance'].includes(lead.employment_type))) {
    issues.push('confirm the employer can contract with someone in Pakistan and record a contract or freelance arrangement');
  }
  if (!validDate(lead.eligibility_checked_on) || !filled(lead.eligibility_evidence)) {
    issues.push('record the check date and employer evidence');
  }
  if (lead.work_authorization_verified !== true || !filled(lead.work_authorization)) {
    issues.push('record and verify any work-authorization requirements for the intended arrangement');
  }
  return issues;
}

function skillList(value) {
  return Array.isArray(value) ? value.filter(filled) : [];
}

export function reviewLead(lead) {
  const errors = [];
  if (!lead || typeof lead !== 'object' || Array.isArray(lead)) return { errors: ['Expected a job object.'] };
  if (!filled(lead.company)) errors.push('Company is required.');
  if (!filled(lead.role)) errors.push('Role is required.');
  const url = typeof lead.job_url === 'string' ? URL.parse(lead.job_url) : null;
  if (!url || !['http:', 'https:'].includes(url.protocol) || url.username || url.password) {
    errors.push('Enter a public HTTP or HTTPS job URL without credentials.');
  }
  if (!eligibilityValues.includes(lead.eligibility)) errors.push('Choose an eligibility value from the tracker guide.');
  if (!statuses.includes(lead.status)) errors.push('Choose a status from the tracker guide.');
  const remaining = eligibilityIssues(lead);
  if (applicationStatuses.includes(lead.status) && remaining.length) {
    errors.push(`Before using ${lead.status}, ${remaining.join(', and ')}.`);
  }
  const core = [lead.role, ...skillList(lead.required_skills)].join('\n');
  const optional = skillList(lead.nice_to_have_skills).join('\n');
  const matches = matchRules.flatMap(({ label, pattern, field, points }) => {
    const manual = field && lead[field];
    if (pattern.test(core) || manual === 'High') return [{ label, points }];
    if (pattern.test(optional) || manual === 'Medium') return [{ label, points: Math.floor(points / 2) }];
    return [];
  });
  if (!remaining.length && (lead.eligibility === 'Worldwide' || /\b(?:remote|worldwide|global)\b/i.test(lead.remote_region || ''))) {
    matches.push({ label: 'Verified remote eligibility from Pakistan', points: 12 });
  }
  return {
    errors,
    eligibilityVerified: !remaining.length,
    score: matches.reduce((sum, match) => sum + match.points, 0),
    matches: matches.map(match => match.label),
  };
}

async function main() {
  const input = process.argv[2] || new URL('../../.job-search/leads.json', import.meta.url);
  let leads;
  try {
    leads = JSON.parse(await readFile(input, 'utf8'));
  } catch {
    console.error('Could not read the lead list. Use a local JSON file and check its syntax.');
    return 1;
  }
  if (!Array.isArray(leads)) {
    console.error('Expected a JSON array of manually collected leads.');
    return 1;
  }
  if (!leads.length) {
    console.log('No saved leads.');
    return 0;
  }

  const results = leads.map((lead, index) => ({ lead, line: index + 1, ...reviewLead(lead) }));
  for (const { line, errors } of results) {
    if (errors.length) console.error(`Lead ${line} — ${errors.join(' ')}`);
  }
  const valid = results.filter(result => !result.errors.length).sort((a, b) => b.score - a.score);
  if (valid.length) {
    console.table(valid.map(({ line, lead, score, matches, eligibilityVerified }) => ({
      lead: line, company: lead.company, role: lead.role, score,
      eligibility: eligibilityVerified ? lead.eligibility : lead.eligibility + ' (hold)',
      matches: matches.join(', '),
    })));
  }
  return valid.length === results.length ? 0 : 1;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = await main();
}
