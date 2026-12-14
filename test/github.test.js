import assert from 'node:assert/strict';
import test from 'node:test';
import { createGitHubHandler } from '../api/github.js';

const request = new Request('https://portfolio.example/api/github');
const routes = {
  profile: { name: 'Rao Nasir', login: 'nasirali0099', public_repos: 1, followers: 1 },
  repos: [{ name: 'public-work', private: false, language: 'PHP', html_url: 'https://github.com/example/public-work', stargazers_count: 1, forks_count: 2 },
    { name: 'private-work', private: true }],
  events: [{ type: 'PushEvent', public: true, repo: { name: 'example/public-work' }, created_at: '2026-11-01T10:00:00Z' },
    { type: 'PushEvent', public: false, repo: { name: 'example/private-work' } }],
};

test('shares an in-flight refresh and exposes public repository and event data', async () => {
  let calls = 0;
  const github = createGitHubHandler({ token: '', fetcher: url => {
    calls++;
    return Response.json(url.includes('/repos') ? routes.repos : url.includes('/events') ? routes.events : routes.profile);
  } });
  const results = await Promise.all([github(request), github(request)]);
  assert.equal(calls, 3);
  const data = await results[0].json();
  assert.deepEqual(data.repositories.map(repo => repo.name), ['public-work']);
  assert.deepEqual(data.activity.map(event => event.repo), ['example/public-work']);
  assert.equal(data.calendar, null);
  assert.equal(results[0].headers.get('vercel-cdn-cache-control').includes('s-maxage=900'), true);
  await github(request);
  assert.equal(calls, 3);
});

test('keeps repositories available when the optional activity response is unusable', async () => {
  const github = createGitHubHandler({ token: '', fetcher: url =>
    Response.json(url.includes('/repos') ? routes.repos : url.includes('/events') ? { message: 'Unavailable' } : routes.profile) });
  const response = await github(request);
  assert.equal(response.status, 200);
  const data = await response.json();
  assert.equal(data.repositories[0].name, 'public-work');
  assert.equal(data.activity, null);
});

test('refreshes required public data while the optional GraphQL request is rate-limited', async () => {
  let now = 0;
  let graphqlCalls = 0;
  const github = createGitHubHandler({ token: 'fixture-token', now: () => now, fetcher: url => {
    if (url.endsWith('/graphql')) {
      graphqlCalls++;
      return new Response(null, { status: 429, headers: { 'Retry-After': '3600' } });
    }
    return Response.json(url.includes('/repos') ? routes.repos : url.includes('/events') ? routes.events : {
      ...routes.profile, followers: now ? 2 : 1,
    });
  } });
  const initial = await (await github(request)).json();
  assert.equal(initial.profile.followers, 1);
  assert.equal(initial.calendar, null);
  now = 16 * 60_000;
  const refreshed = await (await github(request)).json();
  assert.equal(refreshed.stale, false);
  assert.equal(refreshed.profile.followers, 2);
  assert.equal(graphqlCalls, 1);
});

test('serves stale cached data during a rate-limit cooldown', async () => {
  let now = 0;
  let limited = false;
  let calls = 0;
  const github = createGitHubHandler({ token: '', now: () => now, fetcher: url => {
    calls++;
    if (limited) return new Response(null, { status: 429, headers: { 'Retry-After': '230' } });
    return Response.json(url.includes('/repos') ? routes.repos : url.includes('/events') ? routes.events : routes.profile);
  } });
  assert.equal((await (await github(request)).json()).stale, false);
  limited = true;
  now = 16 * 60_000;
  assert.equal((await (await github(request)).json()).stale, true);
  await github(request);
  assert.equal(calls, 6);
});

test('returns a rate-limit fallback and retry time without a snapshot', async () => {
  const github = createGitHubHandler({ token: '', now: () => 0, fetcher: () =>
    new Response(null, { status: 403, headers: { 'x-ratelimit-remaining': '0', 'x-ratelimit-reset': '700' } }) });
  const result = await github(request);
  assert.equal(result.status, 503);
  assert.equal(result.headers.get('retry-after'), '700');
  assert.match((await result.json()).profileUrl, /github.com/);
});

test('uses the GraphQL token only on the server and removes private pins', async () => {
  const github = createGitHubHandler({ token: 'server-token', fetcher: (url, options) => {
    if (!url.includes('/graphql')) {
      assert.equal(options.headers.Authorization, undefined);
      return Response.json(url.includes('/repos') ? routes.repos : url.includes('/events') ? routes.events : routes.profile);
    }
    assert.equal(options.headers.Authorization, 'Bearer server-token');
    return Response.json({ data: { user: {
      pinnedItems: { nodes: [{ name: 'pinned-example', isPrivate: false }, { name: 'private-pin', isPrivate: true }] },
      contributionsCollection: { contributionCalendar: { totalContributions: 10, weeks: [] } },
    } } });
  } });
  const serialized = await (await github(request)).text();
  assert.ok(!serialized.includes('server-token') && !serialized.includes('private-pin'));
  const { pinned, calendar } = JSON.parse(serialized);
  assert.equal(pinned[0].name, 'pinned-example');
  assert.equal(calendar.totalContributions, 10);
});
