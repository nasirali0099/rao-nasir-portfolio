const activityNames = {
  PushEvent: 'Pushed changes to',
  PullRequestEvent: 'Worked on a pull request in',
  IssuesEvent: 'Worked on an issue in',
  IssueCommentEvent: 'Commented in',
  CreateEvent: 'Created a branch, tag or repository in',
  DeleteEvent: 'Deleted a branch or tag in',
  ForkEvent: 'Forked',
  WatchEvent: 'Starred',
};

const dayFormatter = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' });
const dom = (tag, value = '', className = '') => {
  const element = document.createElement(tag);
  if (className) element.className = className;
  element.textContent = value;
  return element;
};

function githubLink(label, url) {
  const link = dom('a', label, 'text-link');
  const safe = new URL(url, 'https://github.com');
  link.href = safe.origin === 'https://github.com' ? safe.href : 'https://github.com';
  return link;
}

function repoGroup(title, repositories, emptyMessage) {
  const group = dom('section', '', 'github-group');
  group.append(dom('h3', title));
  if (!repositories?.length) {
    group.append(dom('p', emptyMessage));
    return group;
  }
  const grid = dom('div', '', 'grid cols-3');
  for (const repo of repositories) {
    const card = dom('article', '', 'card repo-card');
    const heading = dom('h4');
    heading.append(githubLink(repo.name, repo.url));
    card.append(heading);
    if (repo.description) card.append(dom('p', repo.description));
    card.append(dom('p', [repo.language, `${repo.stars} stars`, `${repo.forks} forks`].filter(Boolean).join(' · '), 'repo-meta'));
    grid.append(card);
  }
  group.append(grid);
  return group;
}

function contributionCalendar(data, profileUrl) {
  const section = dom('section', '', 'github-group');
  section.append(dom('h3', 'Contribution calendar'));
  if (data?.weeks?.length) {
    section.append(dom('p', `${data.totalContributions.toLocaleString()} GitHub contributions over the past year.`));
    const scroll = dom('div', '', 'contribution-scroll');
    scroll.tabIndex = 0;
    scroll.setAttribute('role', 'region');
    scroll.setAttribute('aria-label', 'Scrollable contribution graph');
    const grid = dom('div', '', 'contribution-grid');
    grid.setAttribute('aria-hidden', 'true');
    for (const week of data.weeks) {
      const column = dom('div', '', 'contribution-week');
      for (const day of week.contributionDays) {
        const square = dom('span');
        square.style.gridRow = String(new Date(`${day.date}T00:00:00Z`).getUTCDay() + 1);
        square.dataset.level = day.contributionLevel;
        square.title = `${dayFormatter.format(new Date(day.date))} · ${day.contributionCount} contributions`;
        column.append(square);
      }
      grid.append(column);
    }
    scroll.append(grid);
    section.append(scroll);
  }
  section.append(githubLink('View contribution history on GitHub', profileUrl));
  return section;
}

function activityGroup(events) {
  const section = dom('section', '', 'github-group');
  section.append(dom('h3', 'Recent public activity'));
  if (!events?.length) {
    section.append(dom('p', events ? 'No recent public events.' : 'Public activity is temporarily unavailable.'));
    return section;
  }
  const list = dom('ul', '', 'github-events');
  for (const event of events) {
    const item = dom('li', `${activityNames[event.type] || 'Activity in'} `);
    item.append(githubLink(event.repo, `https://github.com/${event.repo}`), dom('time', dayFormatter.format(new Date(event.date))));
    item.querySelector('time').dateTime = event.date;
    list.append(item);
  }
  section.append(list);
  return section;
}

export async function loadGitHub(region) {
  const skeleton = region.querySelector('[data-skeleton]');
  const status = region.querySelector('[data-github-status]');
  const content = region.querySelector('[data-github-content]');
  const fallback = region.querySelector('[data-github-fallback]');
  skeleton.hidden = false;
  status.textContent = 'Loading public GitHub data…';
  try {
    const response = await fetch('/api/github', { signal: AbortSignal.timeout(7500) });
    if (!response.ok) throw new Error('GitHub data unavailable');
    const data = await response.json();
    const details = dom('div', '', 'github-details');
    if (data.profile.bio) details.append(dom('p', data.profile.bio));
    details.append(dom('p', `${data.profile.repos} public repositories · ${data.profile.followers} followers`));
    content.replaceChildren(details);
    if (data.pinned?.length) content.append(repoGroup('Pinned repositories', data.pinned));
    content.append(
      repoGroup('Public repositories', data.repositories, 'No public repositories are available.'),
      contributionCalendar(data.calendar, data.profile.url),
      activityGroup(data.activity),
    );
    status.textContent = data.stale ? 'Showing recently cached GitHub data.' : '';
    fallback.hidden = true;
  } catch {
    content.replaceChildren();
    status.textContent = 'Live GitHub data is temporarily unavailable.';
  } finally {
    skeleton.hidden = true;
  }
}
