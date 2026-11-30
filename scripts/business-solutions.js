import { businessObjectives, businessSolutions, solutionCategories } from '../content/business-solutions.js';
import { projects } from '../content/projects.js';
import { action, escapeHtml as e, filterControls, filterEmpty, icon, section, tags } from './ui.js';

function solutionCard({ title, symbol, category, challenge, solution, benefits, technologies, project, projectType }) {
  const related = projects.find(({ slug }) => slug === project);
  return `<article class="card business-card solution-card" data-filter-item data-category="${e(category)}" data-scroll-reveal>
    <span class="card-icon">${icon(symbol)}</span>
    <h3>${e(title)}</h3>
    <dl class="solution-facts">
      <dt>The Challenge</dt>
      <dd>${e(challenge)}</dd>
    </dl>
    <details class="solution-details">
      <summary>Explore solution <span class="sr-only">for ${e(title)}</span>${icon('chevron')}</summary>
      <dl class="solution-facts">
        <dt>My Solution</dt>
        <dd>${e(solution)}</dd>
        <dt class="solution-value">Business Value</dt>
        <dd><ul>${benefits.map(benefit => `<li>${e(benefit)}</li>`).join('')}</ul></dd>
        <dt>Technologies</dt>
        <dd>${tags(technologies)}</dd>
      </dl>
      ${related ? `<a class="text-link" href="/work/${e(related.slug)}/">${related.overviewOnly ? 'Related project' : 'Related case study'}: ${e(related.name)} ${icon('arrow')}</a>` : ''}
    </details>
    <a class="text-link solution-inquiry" href="#contact" data-project-type="${e(projectType)}">Discuss This Solution <span class="sr-only">for ${e(title)}</span>${icon('arrow')}</a>
  </article>`;
}

export function businessProblems(bookingLink) {
  const consultation = bookingLink
    ? action(bookingLink, 'Schedule a Consultation', { symbol: bookingLink.startsWith('#') ? 'down' : 'external' })
    : action('#contact', 'Schedule a Consultation', { projectType: 'Technical Consultation' });
  return section('business-problems', 'FROM BUSINESS CHALLENGES TO DIGITAL SOLUTIONS', 'Business Problems I Solve', `
    <div data-filter>
      ${filterControls(solutionCategories, { allLabel: 'All Solutions', label: 'Filter business solutions by category' })}
      <div class="grid solution-grid">${businessSolutions.map(solutionCard).join('')}</div>
      ${filterEmpty}
    </div>
    <section class="solution-objectives" aria-labelledby="solution-objectives-title">
      <h3 id="solution-objectives-title">Delivering Real Business Impact</h3>
      <p>We can agree on the objective and baseline before implementation, then measure what changes.</p>
      <ul class="grid objective-grid" role="list">${businessObjectives.map(([symbol, label]) => `
        <li>${icon(symbol)}<span>${e(label)}</span></li>`).join('')}</ul>
    </section>
    <section class="card solution-cta" aria-labelledby="solution-cta-title">
      <h3 id="solution-cta-title">Have a Complex Business Challenge?</h3>
      <p>Tell me which workflow is failing, slow, or manual. We can discuss what to measure, what to change first, and what a first release should include.</p>
      <div class="section-actions">
        ${action('#contact', 'Discuss Your Business Challenge', { primary: true })}
        ${consultation}
        ${action('#projects', 'Explore My Case Studies')}
      </div>
    </section>`, {
    className: 'business-solutions',
    intro: 'Start with the problem your team faces, from payment failures and slow APIs to manual reporting. Each solution shows what I can build and which outcome we can track.',
  });
}
