import { createServer } from 'node:http';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from './build.js';
import { validateLead } from '../server/contact-fields.js';

const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.pdf': 'application/pdf', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webp': 'image/webp',
  '.jpg': 'image/jpeg', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml; charset=utf-8',
};
const config = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8'));
const headers = Object.fromEntries(config.headers[0].headers.map(({ key, value }) => [key, value]));

export async function startTestServer(port = 0, env = {}) {
  const directory = await mkdtemp(join(tmpdir(), 'portfolio-ui-'));
  const output = join(directory, 'dist');
  try {
    await build({ output, staging: join(directory, 'staging'), env });
  } catch (error) {
    await rm(directory, { recursive: true, force: true });
    throw error;
  }

  const server = createServer(async (request, response) => {
    const json = (status, value) => response.writeHead(status, { ...headers, 'Content-Type': 'application/json' }).end(JSON.stringify(value));
    try {
      const path = decodeURIComponent(new URL(request.url, 'http://127.0.0.1').pathname);
      if (path === '/api/contact' && request.method === 'POST') {
        const chunks = [];
        for await (const chunk of request) chunks.push(chunk);
        const { errors } = validateLead(JSON.parse(Buffer.concat(chunks).toString()));
        return Object.keys(errors).length
          ? json(422, { message: 'Check the highlighted fields.', errors })
          : json(200, { message: 'Test fixture accepted the inquiry.' });
      }
      if (path === '/api/github') return json(503, { message: 'GitHub fixture is unavailable.' });
      if (path.startsWith('/api/')) return json(404, { message: 'No fixture for this API route.' });
      if (!['GET', 'HEAD'].includes(request.method)) return response.writeHead(405, headers).end();
      const target = resolve(output, `.${path}${path.endsWith('/') ? 'index.html' : ''}`);
      if (!target.startsWith(output + sep)) return response.writeHead(403, headers).end();
      const content = await readFile(target).catch(() => null);
      if (!content) {
        const page = await readFile(join(output, '404.html'));
        return response.writeHead(404, { ...headers, 'Content-Type': types['.html'] }).end(request.method === 'HEAD' ? undefined : page);
      }
      response.writeHead(200, { ...headers, 'Content-Type': types[extname(target)] || 'application/octet-stream' });
      response.end(request.method === 'HEAD' ? undefined : content);
    } catch {
      if (response.headersSent) return response.destroy();
      json(400, { message: 'Invalid fixture request.' });
    }
  });
  await new Promise((done, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () => done(undefined));
  }).catch(async error => {
    await rm(directory, { recursive: true, force: true });
    throw error;
  });
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Missing fixture server address.');
  return {
    origin: `http://127.0.0.1:${address.port}`,
    async close() {
      await new Promise(done => server.close(done));
      await rm(directory, { recursive: true, force: true });
    },
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const fixture = await startTestServer(Number(process.env.PORT || 4187), {
    PORTFOLIO_ANALYTICS: '1',
    PORTFOLIO_VERCEL_CUSTOM_EVENTS: '1',
    GA4_MEASUREMENT_ID: 'G-TESTFIXTURE',
  });
  const stop = async () => {
    await fixture.close();
    process.exit(0);
  };
  process.once('SIGTERM', stop);
  process.once('SIGINT', stop);
  console.log(`Fixture server ready at ${fixture.origin}`);
}
