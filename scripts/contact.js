import { budgets, fields } from '../server/contact-fields.js';
import { briefTypes, inquiryOptions, recommendations } from '../assets/inquiry-options.js';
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

    return `<div class="form-field${field.multiline ? ' form-wide' : ''}" data-lead-field="${name}"><label for="lead-${name}">${e(field.label)}${required ? '' : ' <span>(optional)</span>'}</label>
      ${name === 'description' ? '<p id="lead-description-help" hidden></p>' : ''}
      ${control}<span class="field-error" id="lead-${name}-error"></span></div>`;
  });

  return `<form class="card contact-form" action="/api/contact" method="post" data-contact-form>
    <div class="inquiry-guide" data-inquiry-guide hidden>
      <div class="form-field"><label for="inquiry-goal">What brings you here?</label>
      <select id="inquiry-goal"><option value="">Choose an inquiry type</option>
      ${inquiryOptions.map(({ type, label }) => `<option value="${e(type)}">${e(label)}</option>`).join('')}</select></div>
      <button type="button" class="text-link" data-inquiry-toggle aria-controls="inquiry-details" aria-expanded="false">Use the standard form</button>
    </div>
    <fieldset id="inquiry-details" class="inquiry-details">
    <legend class="sr-only">Inquiry details</legend>
    <div class="form-fields">${inputs.join('')}</div>
    <div class="form-honeypot" aria-hidden="true" inert><label for="lead-website">Leave this field blank</label><input id="lead-website" name="website" autocomplete="off" tabindex="-1"></div>
    <p class="privacy-note" id="contact-privacy">I use the information you submit to respond to your inquiry. Please omit credentials, payment details, and confidential records. <a href="/privacy/">Read the privacy notice</a>.</p>
    <div class="form-actions"><button type="submit" class="button button-primary" aria-describedby="contact-privacy">Send inquiry ${icon('arrow')}</button></div>
    </fieldset>
    <p role="status" class="form-status" data-form-status></p>
  </form>`;
}

export function relevantWork() {
  return `<section id="relevant-work" class="card relevant-work" data-relevant-work aria-labelledby="relevant-work-title" hidden>
    <h2 id="relevant-work-title">Find relevant work</h2>
    <div class="form-field"><label for="work-topic">Topic</label><select id="work-topic">
      <option value="">Choose a topic</option>${recommendations.map(({ id, label }) =>
        `<option value="${id}">${e(label)}</option>`).join('')}
    </select></div>
    ${recommendations.map(({ id, links }) => `<ul data-work-topic="${id}" hidden>${links.map(([href, label]) =>
      `<li><a href="${e(href)}">${e(label)}</a></li>`).join('')}</ul>`).join('')}
    <p class="sr-only" data-work-status role="status"></p>
  </section>`;
}

export function projectBrief() {
  return `<details class="card brief-builder" id="project-brief" data-project-brief hidden>
    <summary>Build a project brief</summary>
    <p>Draft a brief in this tab. You can copy it or add it to your inquiry before sending.</p>
    <form data-brief-form>
      <div class="form-fields">
        <div class="form-field"><label for="brief-type">Project type</label><select id="brief-type" name="type" required>
          <option value="">Choose a project type</option>${briefTypes.map(({ label }, index) =>
            `<option value="${index}">${e(label)}</option>`).join('')}</select></div>
        <div class="form-field"><label for="brief-stack">Current stack</label><input id="brief-stack" name="stack" maxlength="200"></div>
        <div class="form-field form-wide"><label for="brief-objective">Objective</label><textarea id="brief-objective" name="objective" rows="2" maxlength="500" required></textarea></div>
        <div class="form-field"><label for="brief-integrations">Integrations</label><input id="brief-integrations" name="integrations" maxlength="250"></div>
        <div class="form-field"><label for="brief-timeline">Expected timeline</label><input id="brief-timeline" name="timeline" maxlength="120"></div>
        <div class="form-field"><label for="brief-budget">Budget band</label><select id="brief-budget" name="budget">
          <option value="">Choose a band (optional)</option>${budgets.map(budget => `<option>${e(budget)}</option>`).join('')}</select></div>
        <div class="form-field form-wide"><label for="brief-notes">Notes</label><textarea id="brief-notes" name="notes" rows="3" maxlength="1500"></textarea></div>
      </div>
      <div class="section-actions"><button type="submit" class="button button-primary">Generate brief</button></div>
    </form>
    <div data-brief-result hidden>
      <div class="form-field"><label for="brief-output">Plain-text brief</label><textarea id="brief-output" readonly rows="6"></textarea></div>
      <div class="section-actions"><button type="button" class="button button-outline" data-copy-brief>Copy Brief</button>
      <button type="button" class="button button-primary" data-continue-brief>Continue to Contact</button></div>
    </div>
    <p data-brief-status class="form-status" role="status"></p>
  </details>`;
}
