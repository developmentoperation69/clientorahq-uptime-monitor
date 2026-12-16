import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';
import { checkCertificate } from './ssl.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export async function loadTargets(file = path.join(ROOT, 'urls.yml')) {
  const content = await fs.readFile(file, 'utf8');
  const config = parse(content);

  if (!Array.isArray(config?.urls)) {
    throw new Error('Invalid urls.yml: expected a urls array');
  }

  for (const target of config.urls) {
    if (
      typeof target.name !== 'string' ||
      typeof target.url !== 'string' ||
      !['http:', 'https:'].includes(new URL(target.url).protocol)
    ) {
      throw new Error(`Invalid monitoring target: ${JSON.stringify(target)}`);
    }
  }

  return config.urls;
}

export async function checkUrl(target, options = {}) {
  const {
    fetchImpl = fetch,
    timeoutMs = 15000,
    retries = 1
  } = options;

  let lastResult;

  for (let attempt = 0; attempt <= retries; attempt++) {
    const started = Date.now();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetchImpl(target.url, {
        method: 'GET',
        redirect: 'follow',
        signal: controller.signal,
        headers: {
          'User-Agent': 'ClientoraHQ-Uptime-Monitor'
        }
      });

      lastResult = {
        name: target.name,
        url: target.url,
        statusCode: response.status,
        responseTimeMs: Date.now() - started,
        finalUrl: response.url || target.url,
        success: response.ok,
        error: null,
        checkedAt: new Date().toISOString()
      };

      if (lastResult.success) return lastResult;
    } catch (error) {
      lastResult = {
        name: target.name,
        url: target.url,
        statusCode: null,
        responseTimeMs: Date.now() - started,
        finalUrl: null,
        success: false,
        error: error.name === 'AbortError' ? 'Request timed out' : error.message,
        checkedAt: new Date().toISOString()
      };
    } finally {
      clearTimeout(timer);
    }
  }

  return lastResult;
}

export async function runMonitor(options = {}) {
  const targets = options.targets || await loadTargets();
  const results = [];

  // Check website availability
  for (const target of targets) {
    results.push(await checkUrl(target, options));
  }

  // Collect unique HTTPS hostnames
  const hostnames = [
    ...new Set(
      targets
        .filter(target => new URL(target.url).protocol === 'https:')
        .map(target => new URL(target.url).hostname)
    )
  ];

  // Check SSL certificates
  const certificates = [];
  const certificateChecker = options.checkCertificate || checkCertificate;

  for (const hostname of hostnames) {
    try {
      const certificate = await certificateChecker(hostname);

      certificates.push({
        ...certificate,
        error: null
      });
    } catch (error) {
      certificates.push({
        hostname,
        expiryDate: null,
        daysRemaining: null,
        warning: true,
        error: error.message
      });
    }
  }

  const checkedAt = new Date().toISOString();

  const report = {
    checkedAt,
    total: results.length,
    successful: results.filter(result => result.success).length,
    failed: results.filter(result => !result.success).length,
    certificates,
    certificateWarnings: certificates.filter(cert => cert.warning).length,
    results
  };

  // Save monitoring report
  const outputDir = options.outputDir || path.join(ROOT, 'results');

  await fs.mkdir(outputDir, { recursive: true });

  await fs.writeFile(
    path.join(outputDir, 'latest.json'),
    JSON.stringify(report, null, 2)
  );

  const filename = `check-${checkedAt.replace(/[:.]/g, '-')}.json`;

  await fs.writeFile(
    path.join(outputDir, filename),
    JSON.stringify(report, null, 2)
  );

  return report;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const report = await runMonitor();

    console.log(`Monitoring completed: ${report.total} websites`);
    console.log(`Successful: ${report.successful}`);
    console.log(`Failed: ${report.failed}`);
    console.log(`SSL certificates checked: ${report.certificates.length}`);

    console.log(`SSL warnings: ${report.certificateWarnings}`);

    for (const certificate of report.certificates) {
      if (certificate.warning) {
        console.warn(
          `SSL WARNING: ${certificate.hostname} - ${certificate.error || `${certificate.daysRemaining} days remaining`}`
        );
      }
    }

    console.log('Results saved in results/');

    if (report.failed > 0) {
      process.exitCode = 1;
    }
  } catch (error) {
    console.error('Monitoring failed:', error.message);
    process.exitCode = 1;
  }
}
