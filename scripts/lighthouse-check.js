import { execFile } from 'node:child_process';
import { mkdir, readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { promisify } from 'node:util';
import { chromium } from '@playwright/test';
import { startTestServer } from './ui-fixture-server.js';

const require = createRequire(import.meta.url);
const lighthouse = resolve(dirname(require.resolve('lighthouse/package.json')), 'cli/index.js');
const run = promisify(execFile);
const output = resolve('test-results/lighthouse');
await mkdir(output, { recursive: true });

const fixture = await startTestServer();
const failures = [];
try {
  for (const [name, route] of [['home', '/'], ['contact', '/contact/']]) {
    const runs = [];
    for (let index = 1; index <= 3; index++) {
      const report = resolve(output, `${name}-${index}.json`);
      await run(process.execPath, [
        lighthouse, fixture.origin + route, '--quiet', '--output=json', '--output-path=' + report,
        '--only-categories=performance,accessibility,best-practices',
        '--blocked-url-patterns=https://*',
        '--chrome-flags=--headless --disable-background-networking --host-resolver-rules="MAP * ~NOTFOUND, EXCLUDE 127.0.0.1"',
      ], { timeout: 90000, env: { ...process.env, CHROME_PATH: process.env.LIGHTHOUSE_CHROME_PATH || chromium.executablePath() } });
      const result = JSON.parse(await readFile(report, 'utf8'));
      if (result.runtimeError) throw new Error(`${route} Lighthouse did not complete: ${result.runtimeError.message}`);
      const network = result.audits['network-requests']?.details?.items;
      if (!Array.isArray(network)) throw new Error(`${route} Lighthouse network report is missing.`);
      const external = network.map(({ url }) => new URL(url))
        .filter(url => ['https:', 'http:'].includes(url.protocol) && url.origin !== fixture.origin);
      if (external.length) throw new Error(`${route} requested resources outside the local fixture.`);
      runs.push({
        performance: result.categories.performance.score,
        accessibility: result.categories.accessibility.score,
        bestPractices: result.categories['best-practices'].score,
        lcp: result.audits['largest-contentful-paint'].numericValue,
        cls: result.audits['cumulative-layout-shift'].numericValue,
        tbt: result.audits['total-blocking-time'].numericValue,
      });
    }
    const budgets = [
      ['performance', 0.80, 'min'], ['accessibility', 0.90, 'min'], ['bestPractices', 0.90, 'min'],
      ['lcp', 3500, 'max'], ['cls', 0.15, 'max'], ['tbt', 350, 'max'],
    ];
    for (const [metric, limit, direction] of budgets) {
      const median = runs.map(result => result[metric]).sort((a, b) => a - b)[1];
      console.log(`${route} ${metric} median ${median} (${direction} ${limit})`);
      if (!Number.isFinite(median) || (direction === 'min' ? median < limit : median > limit)) {
        failures.push(`${route} ${metric}: ${median} failed ${direction} ${limit}`);
      }
    }
  }
} finally {
  await fixture.close();
}
if (failures.length) throw new Error(failures.join('\n'));
