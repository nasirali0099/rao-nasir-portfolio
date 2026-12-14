import { profile } from '../content/profile.js';

const freshFor = 15 * 60_000;
const staleFor = 24 * 60 * 60_000;
const endpoint = 'https://api.github.com';
const login = profile.gitHubUser;

const featuredQuery = `query($login: String!) {
  user(login: $login) {
    pinnedItems(first: 6, types: REPOSITORY) {
      nodes {
        ... on Repository { name description url stargazerCount forkCount isPrivate primaryLanguage { name } }
      }
    }
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount contributionLevel } }
      }
    }
  }
}`;

function repository(name, description, url, stars, forks, language) {
  return { name, description, url, stars, forks, language };
}

export function createGitHubHandler({ fetcher = fetch, now = Date.now, token = process.env.GITHUB_TOKEN } = {}) {
  let snapshot;
  let retryAt = 0;
  let pending;
  const optionalRetryAt = new Map();

  async function query(path, { body = undefined, optional = false } = {}) {
    if (optional && now() < (optionalRetryAt.get(path) || 0)) return null;
    const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'rao-nasir-portfolio' };
    if (body) headers['Content-Type'] = 'application/json';
    if (body && token) headers.Authorization = `Bearer ${token}`;
    const response = await fetcher(`${endpoint}${path}`, {
      headers, signal: AbortSignal.timeout(5000),
      ...(body ? { method: 'POST', body: JSON.stringify(body) } : {}),
    });
    if (!response.ok) {
      const retryAfter = Number(response.headers.get('retry-after')) || 0;
      const exhausted = response.headers.get('x-ratelimit-remaining') === '0';
      const reset = exhausted ? Number(response.headers.get('x-ratelimit-reset')) * 1000 : 0;
      const rateLimited = [403, 429].includes(response.status);
      const nextAttempt = Math.max(reset || 0, now() + Math.max(rateLimited ? 120 : 45, retryAfter) * 1000);
      if (optional) optionalRetryAt.set(path, nextAttempt);
      else retryAt = Math.max(retryAt, nextAttempt);
      throw new Error(`GitHub returned ${response.status}`);
    }
    return response.json();
  }

  async function refresh() {
    const userPath = `/users/${encodeURIComponent(login)}`;
    const [account, repos, events, featured] = await Promise.allSettled([
      query(userPath),
      query(`${userPath}/repos?sort=pushed&per_page=8`),
      query(`${userPath}/events/public?per_page=10`, { optional: true }),
      token ? query('/graphql', { body: { query: featuredQuery, variables: { login } }, optional: true }) : null,
    ]);
    if (account.status === 'rejected' || !account.value?.login || repos.status === 'rejected' || !Array.isArray(repos.value)) {
      throw new Error('GitHub profile or repositories unavailable');
    }
    const user = account.value;
    const extra = featured.status === 'fulfilled' ? featured.value?.data?.user : null;
    const activity = events.status === 'fulfilled' && Array.isArray(events.value) ? events.value : null;
    const data = {
      profile: {
        name: user.name || login, login, bio: user.bio, location: user.location, repos: user.public_repos,
        followers: user.followers, url: profile.links.GitHub,
      },
      repositories: repos.value.filter(repo => repo.private === false).map(repo =>
        repository(repo.name, repo.description, repo.html_url, repo.stargazers_count, repo.forks_count, repo.language)),
      activity: activity?.filter(event => event?.public === true && event.repo?.name && Number.isFinite(Date.parse(event.created_at)))
        .map(event => ({ type: event.type, repo: event.repo.name, date: event.created_at })).slice(0, 5) ?? null,
      pinned: extra?.pinnedItems?.nodes?.filter(repo => repo?.isPrivate === false).map(repo =>
        repository(repo.name, repo.description, repo.url, repo.stargazerCount, repo.forkCount, repo.primaryLanguage?.name)) ?? null,
      calendar: extra?.contributionsCollection?.contributionCalendar ?? null,
    };
    snapshot = { data, timestamp: now() };
    return data;
  }

  function result(data, stale = false) {
    return Response.json({ ...data, stale }, {
      headers: {
        'Cache-Control': 'public, max-age=120',
        'Vercel-CDN-Cache-Control': stale ? 'public, s-maxage=60' : 'public, s-maxage=900, stale-while-revalidate=86400',
      },
    });
  }

  return async function github(request) {
    if (request.method !== 'GET') return new Response(null, { status: 405, headers: { Allow: 'GET' } });
    if (snapshot && now() - snapshot.timestamp < freshFor) return result(snapshot.data);
    try {
      if (now() >= retryAt) {
        pending ??= refresh().finally(() => { pending = undefined; });
        return result(await pending);
      }
    } catch {
      retryAt = Math.max(retryAt, now() + 45_000);
    }
    if (snapshot && now() - snapshot.timestamp < staleFor) return result(snapshot.data, true);
    return Response.json({ message: 'GitHub data is temporarily unavailable.', profileUrl: profile.links.GitHub }, {
      status: 503, headers: {
        'Cache-Control': 'no-store', 'Vercel-CDN-Cache-Control': 's-maxage=60',
        'Retry-After': String(Math.max(0, Math.ceil((retryAt - now()) / 1000))),
      },
    });
  };
}

export default { fetch: createGitHubHandler() };
