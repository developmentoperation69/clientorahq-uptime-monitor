
import fs from 'node:fs';

const input = 'test-results/playwright-results.json';
const outputDir = 'site';
const output = `${outputDir}/status.json`;

const historyInput = 'state/uptime-history.json';
const historyOutput = 'site/uptime-status.json';

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
const COVERAGE_TOLERANCE_MS = 30 * 60 * 1000;

fs.mkdirSync(outputDir, { recursive: true });

let uptimeStatus = {
  generatedAt: new Date().toISOString(),
  overallStatus: 'unknown',
  total: 0,
  websites: [],
  certificates: [],
  message: 'Uptime history is not available yet.'
};

if (fs.existsSync(historyInput)) {
  const history = JSON.parse(
    fs.readFileSync(historyInput, 'utf8')
  );

  if (!Array.isArray(history)) {
    throw new Error('Uptime history must be an array.');
  }

  if (history.length > 0) {
    const latest = history.at(-1);
    const lastCheck = new Date(latest.checkedAt).getTime();

    if (!Number.isFinite(lastCheck)) {
      throw new Error('Latest uptime history timestamp is invalid.');
    }

    const windowStart = lastCheck - SEVEN_DAYS_MS;

    const sevenDayHistory = history.filter(snapshot => {
      const timestamp = new Date(snapshot.checkedAt).getTime();

      return Number.isFinite(timestamp) &&
        timestamp >= windowStart &&
        timestamp <= lastCheck;
    });

    const allUrls = new Map();

    for (const snapshot of history) {
      for (const result of snapshot.results || []) {
        if (!allUrls.has(result.url)) {
          allUrls.set(result.url, []);
        }

        allUrls.get(result.url).push({
          ...result,
          checkedAt: snapshot.checkedAt
        });
      }
    }

    uptimeStatus.websites = [...allUrls.entries()].map(
      ([url, allChecks]) => {
        const checks = sevenDayHistory.flatMap(snapshot =>
          (snapshot.results || [])
            .filter(result => result.url === url)
            .map(result => ({
              ...result,
              checkedAt: snapshot.checkedAt
            }))
        );

        const firstCheck = checks.length
          ? new Date(checks[0].checkedAt).getTime()
          : NaN;

        const hasSevenDays =
          Number.isFinite(firstCheck) &&
          firstCheck <= windowStart + COVERAGE_TOLERANCE_MS;

        const successful = checks.filter(item => item.success).length;

        const responseTimes = checks
          .filter(item =>
            item.success &&
            Number.isFinite(item.responseTimeMs)
          )
          .map(item => item.responseTimeMs);

        const failures = allChecks.filter(item => !item.success);
        const lastFailure = failures.at(-1);

        return {
          name: allChecks.at(-1).name,
          url,

          uptimePercentage: hasSevenDays && checks.length > 0
            ? Number(
                ((successful / checks.length) * 100).toFixed(2)
              )
            : null,

          checks: checks.length,

          averageResponseTimeMs: responseTimes.length
            ? Math.round(
                responseTimes.reduce((sum, value) => sum + value, 0) /
                responseTimes.length
              )
            : null,

          lastFailure: lastFailure
            ? {
                checkedAt: lastFailure.checkedAt || null,
                statusCode: lastFailure.statusCode ?? null,
                error: lastFailure.error || null
              }
            : null,

          latestStatus: allChecks.at(-1).success
            ? 'operational'
            : 'failed'
        };
      }
    );

    uptimeStatus.total = uptimeStatus.websites.length;
    uptimeStatus.certificates = latest.certificates || [];

    uptimeStatus.overallStatus =
      uptimeStatus.websites.length > 0 &&
      uptimeStatus.websites.every(
        website => website.latestStatus === 'operational'
      )
        ? 'operational'
        : 'degraded';

    const completeSevenDayData =
      uptimeStatus.websites.length > 0 &&
      uptimeStatus.websites.every(
        website => website.uptimePercentage !== null
      );

    uptimeStatus.message = completeSevenDayData
      ? 'Seven-day uptime calculated from recorded checks.'
      : 'Collecting data: complete seven-day history is not available for every website yet.';
  }
}

fs.writeFileSync(
  historyOutput,
  JSON.stringify(uptimeStatus, null, 2) + '\n'
);

function collectTests(suites, results = []) {
  for (const suite of suites || []) {
    for (const spec of suite.specs || []) {
      for (const test of spec.tests || []) {
        const runs = test.results || [];
        const lastRun = runs.at(-1);

        results.push({
          name: spec.title,
          status: lastRun?.status === 'passed'
            ? 'passed'
            : lastRun?.status === 'skipped'
              ? 'skipped'
              : 'failed',
          url: test.annotations?.find(
            item => item.type === 'url'
          )?.description || null
        });
      }
    }

    collectTests(suite.suites, results);
  }

  return results;
}

let status;

if (fs.existsSync(input)) {
  const report = JSON.parse(
    fs.readFileSync(input, 'utf8')
  );

  const tests = collectTests(report.suites);

  const passed = tests.filter(
    test => test.status === 'passed'
  ).length;

  const failed = tests.filter(
    test => test.status === 'failed'
  ).length;

  const skipped = tests.filter(
    test => test.status === 'skipped'
  ).length;

  status = {
    generatedAt: new Date().toISOString(),
    overallStatus:
      failed > 0 || tests.length === 0
        ? 'degraded'
        : 'operational',
    total: tests.length,
    passed,
    failed,
    skipped,
    duration: report.stats?.duration ?? 0,
    tests
  };
} else {
  status = {
    generatedAt: new Date().toISOString(),
    overallStatus: 'unknown',
    total: 0,
    passed: 0,
    failed: 0,
    skipped: 0,
    duration: 0,
    tests: [],
    message: 'Playwright results were not generated.'
  };
}

fs.writeFileSync(
  output,
  JSON.stringify(status, null, 2) + '\n'
);

console.log(`Status generated: ${output}`);
console.log(JSON.stringify(status, null, 2));
