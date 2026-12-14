export const recommendations = [
  { id: 'payments', label: 'Payments and FinTech', links: [
    ['/work/cardeye/', 'CardEye payment gateway case study'],
    ['/services/payment-gateway-integration/', 'Laravel payment gateway integration'],
  ] },
  { id: 'full-stack', label: 'SaaS and full-stack', links: [
    ['/work/repairdesk/', 'RepairDesk SaaS case study'],
    ['/services/laravel-development/', 'Full-stack Laravel and Vue.js development'],
  ] },
  { id: 'api', label: 'APIs and integrations', links: [
    ['/services/#integrations', 'Third-party integration examples'],
    ['/services/api-integration/', 'Laravel API development and integration'],
  ] },
  { id: 'ai', label: 'AI automation', links: [
    ['/services/ai-integration/', 'AI integration and application development'],
  ] },
  { id: 'trading', label: 'Trading and market-data engineering', links: [
    ['/labs/trading-market-data/', 'Trading and Market-Data Engineering Lab'],
  ] },
];

export const inquiryOptions = [
  { label: 'Hiring for a full-time role', type: 'Full-time role', topic: 'full-stack', detail: 'Role details', prompt: 'Share the responsibilities, team stack, and any time-zone overlap you need.' },
  { label: 'Contract engineering', type: 'Contract engagement', topic: 'full-stack', detail: 'Contract scope', prompt: 'Share the team stack, work to deliver, and expected duration.' },
  { label: 'Freelance project', type: 'Freelance project', topic: '', detail: 'Project scope', prompt: 'Share what you need built, your current setup, and the target date.' },
  { label: 'Payment / FinTech project', type: 'Payment Gateway Integration', topic: 'payments', detail: 'Payment workflow', prompt: 'Which providers and workflows are in scope? Include checkout, refunds, or reconciliation if relevant.' },
  { label: 'Laravel modernization', type: 'Legacy Application Modernization', topic: 'full-stack', detail: 'Modernization scope', prompt: 'Share the current Laravel or PHP version, symptoms, and the workflows that need to stay available.' },
  { label: 'API/integration project', type: 'Third-Party API Integration', topic: 'api', detail: 'Integration scope', prompt: 'Name the systems and describe which data or events should move between them.' },
  { label: 'AI automation project', type: 'AI Integration & Automation', topic: 'ai', detail: 'Automation workflow', prompt: 'Describe the current manual workflow, the expected output, and any human review or data constraints.' },
  { label: 'Other', type: 'Other', topic: '', detail: 'Inquiry details', prompt: 'Describe the work or role and what you would like to discuss.' },
];

export const briefTypes = [
  { label: 'SaaS or full-stack development', type: 'Full-Stack Web Development', topic: 'full-stack' },
  { label: 'Trading or market-data prototype', type: 'Other', topic: 'trading' },
  ...inquiryOptions.slice(3),
];

export function formatBrief({ project, stack = '', objective, integrations = '', timeline = '', budget = '', notes = '' }) {
  return [
    ['Project type', project], ['Current stack', stack], ['Objective', objective],
    ['Integrations', integrations], ['Expected timeline', timeline], ['Budget band', budget], ['Notes', notes],
  ].map(([label, value]) => [label, value.trim()])
    .filter(([, value]) => value)
    .map(([label, value]) => `${label}: ${value}`).join('\n');
}
