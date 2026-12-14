import assert from 'node:assert/strict';
import test from 'node:test';
import { createContactHandler } from '../api/contact.js';
import { limits } from '../server/contact-fields.js';
import { createDevContactRateLimiter } from '../server/dev-contact-rate-limit.js';

const origin = 'https://portfolio.example';
const lead = {
  name: 'Example Visitor',
  email: 'visitor@example.com',
  type: 'Payment Gateway Integration',
  budget: 'To be discussed',
  description: 'We are planning a multi-provider checkout.',
};
const env = {
  RESEND_API_KEY: 'resend-test', CONTACT_FROM: 'Portfolio <site@example.com>',
  UPSTASH_REDIS_REST_URL: 'https://limit.example', UPSTASH_REDIS_REST_TOKEN: 'redis-test',
  CONTACT_RATE_LIMIT_SECRET: 'test-rate-limit-secret',
};

function request(data = lead, headers = {}) {
  return new Request(origin + '/api/contact', {
    method: 'POST',
    headers: { Origin: origin, 'Content-Type': 'application/json', 'x-vercel-forwarded-for': '192.0.2.10', ...headers },
    body: typeof data === 'string' ? data : JSON.stringify(data),
  });
}

test('rejects cross-origin, oversized, malformed and spam submissions', async () => {
  const contact = createContactHandler({ env, fetcher: () => assert.fail('Unexpected outbound request') });
  assert.equal((await contact(request(lead, { Origin: 'https://different.example' }))).status, 403);
  assert.equal((await contact(request('a'.repeat(64001)))).status, 413);
  assert.equal((await contact(request('{malformed'))).status, 400);
  assert.equal((await contact(request({ ...lead, website: 'bot.example' }))).status, 422);
  assert.equal((await contact(request(lead, { 'Content-Type': 'text/plain' }))).status, 415);
});

test('provides per-field errors and degrades without credentials', async () => {
  const contact = createContactHandler({ env: {} });
  const invalid = await contact(request({ ...lead, email: 'invalid', country: 'x'.repeat(101), type: '__bad__', description: 'short' }));
  assert.equal(invalid.status, 422);
  assert.deepEqual(Object.keys((await invalid.json()).errors).sort(), ['country', 'description', 'email', 'type']);
  const unavailable = await contact(request());
  assert.equal(unavailable.status, 503);
  assert.match((await unavailable.json()).message, /contact me directly/);
});

test('accepts a budget-free full-time inquiry while requiring a budget choice for projects', async () => {
  const contact = createContactHandler({ env: {} });
  const { budget, ...details } = lead;
  const role = await contact(request({ ...details, type: 'Full-time role' }));
  assert.equal(role.status, 503);
  const project = await contact(request(details));
  assert.equal(project.status, 422);
  assert.deepEqual(Object.keys((await project.json()).errors), ['budget']);
  const freelance = await contact(request({ ...lead, budget, type: 'Freelance project' }));
  assert.equal(freelance.status, 503);
});

test('checks shared rate limits before attempting email delivery', async () => {
  const contact = createContactHandler({ env, fetcher: (url, options) => {
    assert.equal(url, env.UPSTASH_REDIS_REST_URL);
    const command = JSON.parse(options.body);
    assert.equal(command[0], 'EVAL');
    assert.match(command[3], /:ip:[a-f0-9]{64}$/);
    assert.match(command[4], /:email:[a-f0-9]{64}$/);
    assert.ok(!options.body.includes(lead.email));
    return Response.json({ result: 712 });
  } });
  const limited = await contact(request());
  assert.equal(limited.status, 429);
  assert.equal(limited.headers.get('retry-after'), '712');
});

test('uses the Vercel KV integration credentials for shared rate limiting', async () => {
  const kvUrl = 'https://kv.example';
  const kvToken = 'kv-test';
  const contact = createContactHandler({
    env: { ...env, UPSTASH_REDIS_REST_URL: '', UPSTASH_REDIS_REST_TOKEN: '',
      KV_REST_API_URL: kvUrl, KV_REST_API_TOKEN: kvToken },
    fetcher: (url, options) => {
      assert.equal(url, kvUrl);
      assert.equal(options.headers.Authorization, `Bearer ${kvToken}`);
      return Response.json({ result: 60 });
    },
  });
  assert.equal((await contact(request())).status, 429);
});

test('requires shared rate-limit settings in the deployed handler even with Resend configured', async () => {
  const contact = createContactHandler({
    env: { RESEND_API_KEY: env.RESEND_API_KEY, CONTACT_FROM: env.CONTACT_FROM },
    fetcher: () => assert.fail('Unexpected email delivery'),
  });
  assert.equal((await contact(request())).status, 503);
});

test('sends locally without Upstash and enforces email and loopback limits', async () => {
  let time = 0;
  let sent = 0;
  const contact = createContactHandler({
    env: { RESEND_API_KEY: env.RESEND_API_KEY, CONTACT_FROM: env.CONTACT_FROM },
    localRateLimit: createDevContactRateLimiter(() => time),
    fetcher: url => {
      assert.equal(url, 'https://api.resend.com/emails');
      sent++;
      return Response.json({ id: 'test-message' });
    },
  });

  for (let count = 0; count < limits.email; count++) assert.equal((await contact(request())).status, 200);
  const limited = await contact(request({ ...lead, email: lead.email.toUpperCase() }));
  assert.equal(limited.status, 429);
  assert.equal(limited.headers.get('retry-after'), String(limits.windowSeconds));

  for (let count = limits.email; count < limits.ip; count++) {
    assert.equal((await contact(request({ ...lead, email: `visitor-${count}@example.com` }))).status, 200);
  }
  assert.equal((await contact(request({ ...lead, email: 'different@example.com' }))).status, 429);
  assert.equal(sent, limits.ip);

  time += limits.windowSeconds * 1000;
  assert.equal((await contact(request())).status, 200);
});

test('acknowledges delivery and reuses a stable idempotency key for the same inquiry', async () => {
  const keys = [];
  const contact = createContactHandler({ env, fetcher: (url, options) => {
    if (url === env.UPSTASH_REDIS_REST_URL) return Response.json({ result: 0 });
    assert.equal(url, 'https://api.resend.com/emails');
    const payload = JSON.parse(options.body);
    assert.equal(payload.reply_to, lead.email);
    assert.match(payload.text, /Project description:/);
    keys.push(options.headers['Idempotency-Key']);
    return Response.json({ id: 'test-message' });
  } });
  const submission = { ...lead, requestId: 'example-submission-id' };
  assert.equal((await contact(request(submission))).status, 200);
  assert.equal((await contact(request(submission))).status, 200);
  assert.equal(keys[0], keys[1]);
  assert.equal((await contact(request({ ...submission, description: 'A different valid inquiry description.' }))).status, 200);
  assert.notEqual(keys[0], keys[2]);
});

test('supports a native browser form submission', async () => {
  const contact = createContactHandler({ env, fetcher: url =>
    Response.json(url === env.UPSTASH_REDIS_REST_URL ? { result: 0 } : { id: 'test-message' }) });
  const response = await contact(new Request(origin + '/api/contact', {
    method: 'POST', headers: { Origin: origin }, body: new URLSearchParams(lead),
  }));
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /text\/html/);
  assert.match(await response.text(), /Inquiry received/);
});

test('provides a failure state when the email provider cannot deliver', async () => {
  const contact = createContactHandler({ env, fetcher: url => url === env.UPSTASH_REDIS_REST_URL
    ? Response.json({ result: 0 })
    : new Response(null, { status: 500 }) });
  assert.equal((await contact(request())).status, 503);
});
