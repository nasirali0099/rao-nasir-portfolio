import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { pipeline, Readable } from 'node:stream';
import { createGzip } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { createDevContactRateLimiter } from '../server/dev-contact-rate-limit.js';
import { build } from './build.js';

try {
  process.loadEnvFile('.env');
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}

const [{ createContactHandler, hasSharedRateLimitConfig }, { default: github }] = await Promise.all([import('../api/contact.js'), import('../api/github.js')]);
const localRateLimit = hasSharedRateLimitConfig(process.env) ? undefined : createDevContactRateLimiter();
const contact = createContactHandler({ localRateLimit });
const root = fileURLToPath(new URL('../dist', import.meta.url));
const config = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8'));
const securityHeaders = Object.fromEntries(config.headers[0].headers.map(({ key, value }) => [key, value]));
const redirects = new Map(config.redirects.filter(item => !item.source.includes(':')).map(item => [item.source, item.destination]));
const routes = new Map([['/api/contact', contact], ['/api/github', github.fetch]]);
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.pdf': 'application/pdf', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webp': 'image/webp',
  '.jpg': 'image/jpeg', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml; charset=utf-8',
};

async function serve(req, res) {
  const origin = `http://${req.headers.host}`;
  const url = new URL(req.url, origin);
  let path;
  try {
    path = decodeURIComponent(url.pathname);
  } catch {
    res.writeHead(400, securityHeaders).end('The request URL is invalid.');
    return;
  }
  const handler = routes.get(path.replace(/\/$/, ''));
  if (handler) {
    const headers = new Headers(req.headers);
    headers.set('x-vercel-forwarded-for', req.socket.remoteAddress);
    const body = !['GET', 'HEAD'].includes(req.method) ? Readable.toWeb(req) : undefined;
    const options = { method: req.method, headers, body, duplex: 'half' };
    const response = await handler(new Request(url.href, options));
    res.writeHead(response.status, { ...securityHeaders, ...Object.fromEntries(response.headers) });
    if (response.body && req.method !== 'HEAD') Readable.fromWeb(response.body).pipe(res);
    else res.end();
    return;
  }

  if (!['GET', 'HEAD'].includes(req.method)) {
    res.writeHead(405, { ...securityHeaders, Allow: 'GET, HEAD' }).end();
    return;
  }
  if (redirects.has(path)) {
    res.writeHead(308, { ...securityHeaders, Location: redirects.get(path) + url.search }).end();
    return;
  }
  let file = resolve(root, `.${path}`);
  if (file !== root && !file.startsWith(root + sep)) {
    res.writeHead(403, securityHeaders).end();
    return;
  }
  let info = await stat(file).catch(() => null);
  if (info?.isDirectory()) {
    if (!path.endsWith('/')) {
      res.writeHead(308, { ...securityHeaders, Location: `${url.pathname}/${url.search}` }).end();
      return;
    }
    file = resolve(file, 'index.html');
    info = await stat(file).catch(() => null);
  }
  const found = info?.isFile();
  if (!found) file = resolve(root, '404.html');
  const type = types[extname(file)] || 'application/octet-stream';
  const compressible = found && info.size > 1024 && /^(text\/|application\/xml)/.test(type);
  const gzip = compressible && /\bgzip\b/.test(req.headers['accept-encoding'] || '');
  res.writeHead(found ? 200 : 404, {
    ...securityHeaders, 'Content-Type': type, ...(compressible ? { Vary: 'Accept-Encoding' } : {}),
    ...(gzip ? { 'Content-Encoding': 'gzip' } : {}),
  });
  if (req.method === 'HEAD') {
    res.end();
    return;
  }
  const input = createReadStream(file);
  const streams = gzip ? [input, createGzip({ level: 4 }), res] : [input, res];
  pipeline(streams, () => {});
}

await build();
const port = Number(process.env.PORT || 4173);
createServer((req, res) => {
  serve(req, res).catch(() => {
    if (res.headersSent) res.destroy();
    else res.writeHead(500, securityHeaders).end('The local server could not complete this request.');
  });
}).listen(port, '127.0.0.1', () => console.log(`Portfolio available at http://127.0.0.1:${port}/`));
