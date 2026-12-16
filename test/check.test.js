import { test, after, before } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { checkUrl, loadTargets, runMonitor } from '../src/check.js';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

let server;
let baseUrl;
let receivedUserAgent;

before(async () => {
  server = http.createServer((req, res) => {
      receivedUserAgent = req.headers['user-agent'];
    if (req.url === '/healthy') {
      res.writeHead(200);
      res.end('OK');
    } else if (req.url === '/failure') {
      res.writeHead(500);
      res.end('Server Error');
    } else if (req.url === '/redirect') {
      res.writeHead(302, { Location: '/healthy' });
      res.end();
    } else if (req.url === '/slow') {
      setTimeout(() => {
        res.writeHead(200);
        res.end('Slow response');
      }, 300);
    } else {
      res.writeHead(404);
      res.end('Not Found');
    }
  });

  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) =>
    server.close(error => error ? reject(error) : resolve())
  );
});

test('healthy endpoint returns success', async () => {
  const result = await checkUrl(
    { name: 'Healthy', url: `${baseUrl}/healthy` },
    { retries: 0 }
  );

  assert.equal(result.statusCode, 200);
  assert.equal(result.success, true);
});

test('server error returns failure', async () => {
  const result = await checkUrl(
    { name: 'Failure', url: `${baseUrl}/failure` },
    { retries: 0 }
  );

  assert.equal(result.statusCode, 500);
  assert.equal(result.success, false);
});

test('redirect records final destination', async () => {
  const result = await checkUrl(
    { name: 'Redirect', url: `${baseUrl}/redirect` },
    { retries: 0 }
  );

  assert.equal(result.success, true);
  assert.equal(result.finalUrl, `${baseUrl}/healthy`);
});

test('timeout triggers retry and eventually succeeds', async () => {
  let calls = 0;

  const fakeFetch = async (url, options) => {
    calls++;

    if (calls === 1) {
      throw new DOMException('Aborted', 'AbortError');
    }

    return fetch(url, options);
  };

  const result = await checkUrl(
    { name: 'Retry', url: `${baseUrl}/healthy` },
    { fetchImpl: fakeFetch, retries: 1 }
  );

  assert.equal(calls, 2);
  assert.equal(result.success, true);
});

test('slow endpoint times out', async () => {
  const result = await checkUrl(
    { name: 'Slow', url: `${baseUrl}/slow` },
    { timeoutMs: 50, retries: 0 }
  );

  assert.equal(result.success, false);
  assert.equal(result.error, 'Request timed out');
});

test('loads all monitoring targets from urls.yml', async () => {
  const targets = await loadTargets();

  assert.equal(targets.length, 29);
});

test('monitor saves results as JSON', async () => {
  const outputDir = await fs.mkdtemp(
    path.join(os.tmpdir(), 'uptime-monitor-')
  );

  try {
    const report = await runMonitor({
      targets: [
        { name: 'Test Website', url: `${baseUrl}/healthy` }
      ],
      outputDir,
      retries: 0
    });

    assert.equal(report.total, 1);
    assert.equal(report.successful, 1);
    assert.equal(report.failed, 0);

    const saved = JSON.parse(
      await fs.readFile(path.join(outputDir, 'latest.json'), 'utf8')
    );

    assert.equal(saved.results[0].success, true);
  } finally {
    await fs.rm(outputDir, { recursive: true, force: true });
  }
});

test('monitor sends the required User-Agent header', async () => {
  receivedUserAgent = null;

  const result = await checkUrl(
    { name: 'User-Agent Test', url: `${baseUrl}/healthy` },
    { retries: 0 }
  );

  assert.equal(result.success, true);
  assert.equal(
    receivedUserAgent,
    'ClientoraHQ-Uptime-Monitor'
  );
});

test('monitor saves SSL certificate warnings in JSON report', async () => {
  const outputDir = await fs.mkdtemp(
    path.join(os.tmpdir(), 'uptime-ssl-')
  );

  try {
    const report = await runMonitor({
      targets: [
        { name: 'SSL Test', url: 'https://example.com' }
      ],
      outputDir,
      retries: 0,
      checkCertificate: async hostname => ({
        hostname,
        expiryDate: 'Jan 01 00:00:00 2027 GMT',
        daysRemaining: 10,
        warning: true
      })
    });

    assert.equal(report.certificates.length, 1);
    assert.equal(report.certificateWarnings, 1);
    assert.equal(report.certificates[0].warning, true);
    assert.equal(report.certificates[0].daysRemaining, 10);
  } finally {
    await fs.rm(outputDir, { recursive: true, force: true });
  }
});
