import { fields } from '../server/contact-fields.js';
import { escapeHtml as e, icon } from './ui.js';

export function contactForm() {
  const inputs = Object.entries(fields).map(([name, field]) => {
    const required = field.min || field.choices;
    const attributes = `id="lead-${name}" name="${name}"${required ? ' required' : ''} aria-describedby="lead-${name}-error"`;
    const constraints = `${field.min ? ` minlength="${field.min}"` : ''}${field.max ? ` maxlength="${field.max}"` : ''}`;
    const control = field.choices
      ? `<select ${attributes}><option value="">Select an option</option>${field.choices.map(choice => `<option>${e(choice)}</option>`).join('')}</select>`
      : field.multiline
        ? `<textarea ${attributes}${constraints} rows="5"></textarea>`
        : `<input ${attributes}${constraints} type="${field.type || 'text'}" autocomplete="${field.autocomplete}">`;

    return `<div class="form-field${field.multiline ? ' form-wide' : ''}"><label for="lead-${name}">${e(field.label)}${required ? '' : ' <span>(optional)</span>'}</label>
      ${control}<span class="field-error" id="lead-${name}-error"></span></div>`;
  });

  return `<form class="card contact-form" action="/api/contact" method="post" data-contact-form>
    <div class="form-fields">${inputs.join('')}</div>
    <div class="form-honeypot" aria-hidden="true" inert><label for="lead-website">Leave this field blank</label><input id="lead-website" name="website" autocomplete="off" tabindex="-1"></div>
    <p class="privacy-note" id="contact-privacy">I use the information you submit to respond to your inquiry. Please omit credentials, payment details, and confidential records. <a href="/privacy/">Read the privacy notice</a>.</p>
    <div class="form-actions"><button type="submit" class="button button-primary" aria-describedby="contact-privacy">Send inquiry ${icon('arrow')}</button>
    <p role="status" class="form-status" data-form-status></p></div>
  </form>`;
}
