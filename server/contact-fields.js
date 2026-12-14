import { services } from '../content/services.js';

export const projectTypes = [
  ...services.map(([, title]) => title),
  'Full-time role',
  'Contract engagement',
  'Freelance project',
  'Other',
];

export const budgets = [
  'To be discussed',
  'Under $2,500',
  '$2,500–$5,000',
  '$5,000–$10,000',
  '$10,000–$25,000',
  '$25,000+',
];

export const fields = {
  name: { label: 'Full name', min: 2, max: 100, autocomplete: 'name' },
  email: { label: 'Email address', min: 3, max: 254, type: 'email', autocomplete: 'email' },
  company: { label: 'Company name', max: 120, autocomplete: 'organization' },
  country: { label: 'Country', max: 100, autocomplete: 'country-name' },
  type: { label: 'Project type', choices: projectTypes },
  budget: { label: 'Estimated budget (USD)', choices: budgets },
  description: { label: 'Project description', min: 20, max: 4000, multiline: true },
};

export const limits = { bodyBytes: 64000, windowSeconds: 900, email: 3, ip: 5 };

export function validateLead(input) {
  const lead = {};
  const errors = {};
  const fullTimeRole = typeof input?.type === 'string' && input.type.trim() === 'Full-time role';
  for (const [key, field] of Object.entries(fields)) {
    const value = typeof input?.[key] === 'string' ? input[key].trim() : '';
    lead[key] = value;
    if (key === 'budget' && fullTimeRole && !value) {
      continue;
    }
    if (field.choices && !field.choices.includes(value)) {
      errors[key] = `Choose a ${field.label.toLowerCase()}.`;
    } else if (value.length < (field.min || 0) || value.length > (field.max || Infinity)) {
      errors[key] = field.min
        ? `${field.label} must be ${field.min}–${field.max} characters.`
        : `${field.label} must be at most ${field.max} characters.`;
    } else if (key === 'email' && !/^[^\s<>@,;"\\]+@[^\s<>@,;"\\]+\.[^\s<>@,;"\\]+$/.test(value)) {
      errors[key] = 'Enter a valid email address.';
    } else if ((!field.multiline && /[\r\n\u0000]/.test(value)) || value.includes('\u0000')) {
      errors[key] = `Enter valid text for ${field.label.toLowerCase()}.`;
    }
  }
  return { lead, errors };
}
