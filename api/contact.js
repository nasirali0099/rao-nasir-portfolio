import { createHash, createHmac } from 'node:crypto';
import { isIP } from 'node:net';
import { profile } from '../content/profile.js';
import { fields, limits, validateLead } from '../server/contact-fields.js';
import { createGoogleSheetsStore } from '../server/google-sheets.js';
import { escapeHtml as e } from '../scripts/ui.js';

const redisRateLimit = `
local highest_ttl = 0
for i = 1, #KEYS do
  local count = redis.call('INCR', KEYS[i])
  if count == 1 then redis.call('EXPIRE', KEYS[i], tonumber(ARGV[1])) end
  if count > tonumber(ARGV[i + 1]) then
    highest_ttl = math.max(highest_ttl, redis.call('TTL', KEYS[i]))
  end
end
return highest_ttl
`;

const parsers = new Map([
  ['application/json', JSON.parse],
  ['application/x-www-form-urlencoded', text => Object.fromEntries(new URLSearchParams(text))],
]);

const unavailable = 'The form is temporarily unavailable. Please contact me directly by email or LinkedIn.';
const submissionLockSeconds = 210;

/**
 * @param {number} status
 * @param {string} message
 * @param {{ json: boolean, errors?: Record<string, string>, headers?: Record<string, string> }} options
 */
function reply(status, message, { json, errors, headers = {} }) {
  const common = { ...headers, 'Cache-Control': 'no-store' };
  if (json) return Response.json({ message, ...(errors ? { errors } : {}) }, { status, headers: common });

  const details = errors ? `<ul>${Object.values(errors).map(error => `<li>${e(error)}</li>`).join('')}</ul>` : '';
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex"><link rel="stylesheet" href="/assets/style.css"><title>Contact | ${e(profile.name)}</title></head>
  <body><main class="shell detail-page"><header class="detail-heading"><h1>${status === 200 ? 'Inquiry received' : 'Contact'} </h1><p class="lead">${e(message)}</p></header>
  ${details}<p><a href="/#contact">Return to contact</a> · <a href="mailto:${e(profile.email)}">Send an email</a></p></main></body></html>`;
  return new Response(html, { status, headers: { ...common, 'Content-Type': 'text/html; charset=utf-8' } });
}

async function readLead(request, parse) {
  const size = Number(request.headers.get('content-length'));
  if (size > limits.bodyBytes) return { status: 413 };
  if (!request.body) return { status: 400 };
  const reader = request.body.getReader();
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let total = 0;
  let text = '';
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > limits.bodyBytes) {
        await reader.cancel();
        return { status: 413 };
      }
      text += decoder.decode(value, { stream: true });
    }
    const input = parse(text + decoder.decode());
    if (input && typeof input === 'object' && !Array.isArray(input)) return { input };
  } catch {
    return { status: 400 };
  } finally {
    reader.releaseLock();
  }
  return { status: 400 };
}

function redisCredentials(env) {
  const url = env.UPSTASH_REDIS_REST_URL?.trim();
  const token = env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (url && token) return { url, token };

  const kvUrl = env.KV_REST_API_URL?.trim();
  const kvToken = env.KV_REST_API_TOKEN?.trim();
  return kvUrl && kvToken ? { url: kvUrl, token: kvToken } : null;
}

export function hasSharedRateLimitConfig(env) {
  return Boolean(redisCredentials(env) && env.CONTACT_RATE_LIMIT_SECRET?.trim());
}

/** @param {{ env?: NodeJS.ProcessEnv, fetcher?: typeof fetch, localRateLimit?: (email: string) => number | Promise<number> }} [options] */
export function createContactHandler({ env = process.env, fetcher = fetch, localRateLimit } = {}) {
  const spreadsheetId = env.GOOGLE_SHEETS_SPREADSHEET_ID?.trim();
  const credentials = env.GOOGLE_SHEETS_SERVICE_ACCOUNT_JSON?.trim();
  const sheetsRequested = env.CONTACT_STORAGE?.trim() === 'google-sheets' || Boolean(spreadsheetId || credentials);
  const saveInquiry = spreadsheetId && credentials ? createGoogleSheetsStore({
    spreadsheetId, credentials, tab: env.GOOGLE_SHEETS_TAB?.trim() || 'Inquiries', fetcher,
  }) : null;
  const emailConfigured = Boolean(env.RESEND_API_KEY && env.CONTACT_FROM);
  const redisConfig = redisCredentials(env);
  const rateLimitSecret = env.CONTACT_RATE_LIMIT_SECRET?.trim();

  async function redis(command) {
    const result = await fetcher(redisConfig.url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${redisConfig.token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(command),
      signal: AbortSignal.timeout(2500),
    });
    if (!result.ok) throw new Error('Contact Redis unavailable');
    const body = await result.json();
    if (body.error || !Object.hasOwn(body, 'result')) throw new Error('Invalid contact Redis response');
    return body.result;
  }

  async function rateLimit(request, email) {
    // Vercel overwrites this header with the originating IP. The local dev server sets it from the socket.
    const address = request.headers.get('x-vercel-forwarded-for')?.split(',')[0].trim() || '';
    const ip = isIP(address) ? address : 'unknown';
    const hash = value => createHmac('sha256', rateLimitSecret).update(value).digest('hex');

    const result = await redis([
      'EVAL', redisRateLimit, '2',
      `portfolio:{contact}:ip:${hash(ip)}`, `portfolio:{contact}:email:${hash(email.toLowerCase())}`,
      String(limits.windowSeconds), String(limits.ip), String(limits.email),
    ]);
    if (!Number.isSafeInteger(result) || result < 0) throw new Error('Invalid rate limiter response');
    return result;
  }

  function submissionIdentity(lead, id) {
    const fingerprint = createHash('sha256').update(JSON.stringify(lead)).digest('hex');
    const requestId = typeof id === 'string' && /^[\w-]{16,70}$/.test(id) ? id : '';
    const nativeDay = new Date().toISOString().slice(0, 10);
    return {
      emailKey: `portfolio/${requestId ? requestId + '/' : ''}${fingerprint}`,
      sheetId: createHash('sha256').update(`${requestId || nativeDay}/${fingerprint}`).digest('hex'),
    };
  }

  async function send(lead, emailKey) {
    const payload = {
      from: env.CONTACT_FROM,
      to: [env.CONTACT_TO || profile.email],
      reply_to: lead.email,
      subject: 'New portfolio inquiry',
      text: Object.entries(fields).map(([key, field]) => `${field.label}: ${lead[key] || 'Not provided'}`).join('\n\n'),
    };
    const headers = {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': emailKey,
    };
    const response = await fetcher('https://api.resend.com/emails', {
      method: 'POST', headers, body: JSON.stringify(payload), signal: AbortSignal.timeout(4500),
    });
    if (!response.ok) throw new Error('Email delivery unavailable');
    const result = await response.json();
    if (typeof result.id !== 'string' || !result.id) throw new Error('Email provider did not acknowledge the inquiry');
  }

  return async function contact(request) {
    const mime = request.headers.get('content-type')?.split(';')[0].trim().toLowerCase();
    const json = mime === 'application/json' || Boolean(request.headers.get('accept')?.includes('application/json'));
    const fail = (status, message, extras = {}) => reply(status, message, { json, ...extras });
    if (request.method !== 'POST') return fail(405, 'Submit the contact form to send an inquiry.', { headers: { Allow: 'POST' } });
    if (request.headers.get('origin') !== new URL(request.url).origin) return fail(403, 'Open the contact form on this site and try again.');
    const parser = parsers.get(mime);
    if (!parser) {
      return fail(415, 'This form submission format is unsupported.');
    }
    const { input, status } = await readLead(request, parser);
    if (status) return fail(status, status === 413 ? 'The inquiry is too long.' : 'The form data could not be read.');
    if (input.website) return fail(422, 'The inquiry could not be submitted. Please try again.');
    const { lead, errors } = validateLead(input);
    if (Object.keys(errors).length) return fail(422, 'Check the highlighted fields and try again.', { errors });

    if (sheetsRequested && !saveInquiry) {
      console.warn('[contact] Incomplete Google Sheets configuration');
      return fail(503, 'The inquiry form is waiting for its Google Sheets connection. Please contact me directly by email or LinkedIn.');
    }
    if (!saveInquiry && !emailConfigured) {
      console.warn('[contact] No inquiry delivery provider configured');
      return fail(503, unavailable);
    }
    if (!localRateLimit && (!redisConfig || !rateLimitSecret)) {
      console.warn('[contact] Incomplete shared rate-limit configuration');
      return fail(503, unavailable);
    }

    let stage = 'rate limit';
    try {
      const retryAfter = await (localRateLimit ? localRateLimit(lead.email) : rateLimit(request, lead.email));
      if (retryAfter) return fail(429, 'Too many inquiries have been submitted. Please try again later or contact me by email.', {
        headers: { 'Retry-After': String(retryAfter) },
      });
      const { emailKey, sheetId } = submissionIdentity(lead, input.requestId);
      if (!saveInquiry) {
        stage = 'Resend delivery';
        await send(lead, emailKey);
        return fail(200, 'Your inquiry was sent. I’ll reply to the email address you provided.');
      }

      const lock = `portfolio:{contact}:submission:${sheetId}`;
      if (!localRateLimit) {
        stage = 'submission lock';
        const acquired = await redis(['SET', lock, 'pending', 'NX', 'EX', String(submissionLockSeconds)]);
        if (acquired === null) return fail(409, 'This inquiry is being processed. Please wait and try again.', {
          headers: { 'Retry-After': String(submissionLockSeconds) },
        });
        if (acquired !== 'OK') throw new Error('Could not lock contact submission');
      }

      // A failed write can still be completing at Google. Let the lock expire before a retry.
      stage = 'Google Sheets write';
      const added = await saveInquiry(sheetId, lead);
      if (!localRateLimit) await redis(['DEL', lock]).catch(() => {});
      if (added && emailConfigured) {
        await send(lead, emailKey).catch(() => console.warn('The contact inquiry was saved in Google Sheets. Its email notification failed.'));
      }
      return fail(200, 'Your inquiry was received. I’ll reply to the email address you provided.');
    } catch {
      console.warn(`[contact] Inquiry failed at ${stage}`);
      return fail(503, unavailable);
    }
  };
}

export default { fetch: createContactHandler() };
