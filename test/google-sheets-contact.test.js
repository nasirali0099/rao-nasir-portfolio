import assert from 'node:assert/strict';
import { generateKeyPairSync, verify } from 'node:crypto';
import test from 'node:test';
import { createContactHandler } from '../api/contact.js';

const origin = 'https://portfolio.example';
const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const googleAccount = 'portfolio-test@example.iam.gserviceaccount.com';
const sheetsEnv = {
  GOOGLE_SHEETS_SPREADSHEET_ID: 'test-spreadsheet',
  GOOGLE_SHEETS_TAB: "Rao's Inquiries",
  GOOGLE_SHEETS_SERVICE_ACCOUNT_JSON: JSON.stringify({
    type: 'service_account', client_email: googleAccount,
    private_key: privateKey.export({ type: 'pkcs8', format: 'pem' }),
  }),
};
const sharedEnv = {
  ...sheetsEnv, UPSTASH_REDIS_REST_URL: 'https://limit.example', UPSTASH_REDIS_REST_TOKEN: 'redis-test',
  CONTACT_RATE_LIMIT_SECRET: 'test-rate-limit-secret',
};
const resendEnv = { RESEND_API_KEY: 'test-key', CONTACT_FROM: 'inquiries@example.com' };
const lead = {
  name: 'Example Visitor', email: 'visitor@example.com', company: 'Example Company', country: 'Pakistan',
  type: 'Payment Gateway Integration', budget: 'To be discussed', description: '=1+1 remains literal text in the sheet.',
  requestId: 'example-submission-id',
};

function request(data = lead) {
  return new Request(origin + '/api/contact', {
    method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json' }, body: JSON.stringify(data),
  });
}

function googleFixture({ appendStatus = 200, emailStatus = 200 } = {}) {
  const rows = [];
  const operations = [];
  const locks = new Set();

  function fetcher(input, options) {
    const url = new URL(input);
    if (url.hostname === 'oauth2.googleapis.com') {
      operations.push('auth');
      const assertion = new URLSearchParams(options.body).get('assertion');
      const [header, payload, signature] = assertion.split('.');
      const claims = JSON.parse(Buffer.from(payload, 'base64url'));
      assert.equal(claims.iss, googleAccount);
      assert.equal(claims.aud, url.href);
      assert.equal(claims.scope, 'https://www.googleapis.com/auth/spreadsheets');
      assert.ok(verify('RSA-SHA256', Buffer.from(`${header}.${payload}`), publicKey, Buffer.from(signature, 'base64url')));
      return Response.json({ access_token: 'test-access-token', expires_in: 3600 });
    }
    if (url.hostname === 'limit.example') {
      const [command, key] = JSON.parse(options.body);
      if (command === 'EVAL') return Response.json({ result: 0 });
      if (command === 'SET') {
        if (locks.has(key)) return Response.json({ result: null });
        locks.add(key);
        return Response.json({ result: 'OK' });
      }
      assert.equal(command, 'DEL');
      return Response.json({ result: Number(locks.delete(key)) });
    }
    if (url.hostname === 'api.resend.com') {
      operations.push('email');
      assert.equal(rows.length, 1, 'Store the inquiry before notifying');
      return Response.json({ id: 'test-email' }, { status: emailStatus });
    }
    assert.equal(url.hostname, 'sheets.googleapis.com');
    assert.equal(new Headers(options.headers).get('authorization'), 'Bearer test-access-token');
    if (options.method === 'POST') {
      operations.push('append');
      assert.equal(decodeURIComponent(url.pathname), "/v4/spreadsheets/test-spreadsheet/values/'Rao''s Inquiries'!A:I:append");
      assert.equal(url.searchParams.get('valueInputOption'), 'RAW');
      assert.equal(url.searchParams.get('insertDataOption'), 'INSERT_ROWS');
      if (appendStatus !== 200) return Response.json({}, { status: appendStatus });
      rows.push(...JSON.parse(options.body).values);
      return Response.json({ updates: { updatedRows: 1 } });
    }
    operations.push('lookup');
    assert.equal(url.searchParams.get('majorDimension'), 'COLUMNS');
    assert.equal(decodeURIComponent(url.pathname), "/v4/spreadsheets/test-spreadsheet/values/'Rao''s Inquiries'!A:A");
    return Response.json({ values: [rows.map(row => row[0])] });
  }

  return { fetcher, rows, operations, locks };
}

test('Google Sheets stores validated local submissions without Resend and deduplicates retries', async () => {
  const fixture = googleFixture();
  const contact = createContactHandler({ env: sheetsEnv, fetcher: fixture.fetcher, localRateLimit: () => 0 });
  assert.equal((await contact(request({ ...lead, email: 'invalid' }))).status, 422);
  assert.equal(fixture.operations.length, 0);

  const responses = await Promise.all([contact(request()), contact(request())]);
  assert.deepEqual(responses.map(response => response.status), [200, 200]);
  assert.match((await responses[0].json()).message, /inquiry was received/);
  assert.equal((await contact(request())).status, 200);
  assert.deepEqual(fixture.operations, ['auth', 'lookup', 'append', 'lookup']);
  const [row] = fixture.rows;
  assert.match(row[0], /^[a-f0-9]{64}$/);
  assert.match(row[1], /^\d{4}-\d{2}-\d{2}T/);
  assert.deepEqual(row.slice(2), [lead.name, lead.email, lead.company, lead.country, lead.type, lead.budget, lead.description]);
});

test('the shared lock prevents concurrent Sheets writes across deployed handlers', async () => {
  const fixture = googleFixture();
  const options = { env: sharedEnv, fetcher: fixture.fetcher };
  const first = createContactHandler(options);
  const second = createContactHandler(options);
  const responses = await Promise.all([first(request()), second(request())]);
  assert.deepEqual(responses.map(response => response.status).sort(), [200, 409]);
  assert.equal((await second(request())).status, 200);
  assert.equal(fixture.rows.length, 1);
  assert.equal(fixture.locks.size, 0);
});

test('a failed Sheets write retains the shared lock and prevents email delivery', async () => {
  const fixture = googleFixture({ appendStatus: 500 });
  const contact = createContactHandler({ env: { ...sharedEnv, ...resendEnv }, fetcher: fixture.fetcher });
  assert.equal((await contact(request())).status, 503);
  assert.equal((await contact(request())).status, 409);
  assert.equal(fixture.locks.size, 1);
  assert.deepEqual(fixture.operations, ['auth', 'lookup', 'append']);
});

test('a successful Sheets save stays successful when optional email fails', async () => {
  const fixture = googleFixture({ emailStatus: 503 });
  const contact = createContactHandler({ env: { ...sharedEnv, ...resendEnv }, fetcher: fixture.fetcher });
  assert.equal((await contact(request())).status, 200);
  assert.equal((await contact(request())).status, 200);
  assert.deepEqual(fixture.operations, ['auth', 'lookup', 'append', 'email', 'lookup']);
});

test('a partially configured Sheet never falls back to email-only delivery', async () => {
  const contact = createContactHandler({
    env: { ...resendEnv, GOOGLE_SHEETS_SPREADSHEET_ID: 'test-spreadsheet' }, localRateLimit: () => 0,
    fetcher: () => assert.fail('Unexpected provider request'),
  });
  assert.equal((await contact(request())).status, 503);
});

test('explicit Sheets mode reports missing credentials even with Resend configured', async () => {
  const contact = createContactHandler({
    env: { ...resendEnv, CONTACT_STORAGE: 'google-sheets' }, localRateLimit: () => 0,
    fetcher: () => assert.fail('Unexpected provider request'),
  });
  const response = await contact(request());
  assert.equal(response.status, 503);
  assert.match((await response.json()).message, /waiting for its Google Sheets connection/);
});
