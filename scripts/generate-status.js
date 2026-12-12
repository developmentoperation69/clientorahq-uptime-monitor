import fs from 'node:fs';

const input = 'test-results/playwright-results.json';
const outputDir = 'site';
const output = `${outputDir}/status.json`;

fs.mkdirSync(outputDir, { recursive: true });

function collectTests(suites, results = []) {
  for (const suite of suites || []) {
    for (const spec of suite.specs || []) {
      for (const test of spec.tests || []) {
        const runs = test.results || [];
        const lastRun = runs.at(-1);
        results.push({
          name: spec.title,
          status: lastRun?.status === 'passed' ? 'passed' :
                  lastRun?.status === 'skipped' ? 'skipped' : 'failed',
          url: test.annotations?.find(item => item.type === 'url')?.description || null
        });
      }
    }
    collectTests(suite.suites, results);
  }
  return results;
}

let status;

if (fs.existsSync(input)) {
  const report = JSON.parse(fs.readFileSync(input, 'utf8'));
  const tests = collectTests(report.suites);
  const passed = tests.filter(test => test.status === 'passed').length;
  const failed = tests.filter(test => test.status === 'failed').length;
  const skipped = tests.filter(test => test.status === 'skipped').length;

  status = {
    generatedAt: new Date().toISOString(),
    overallStatus: failed > 0 || tests.length === 0 ? 'degraded' : 'operational',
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

fs.writeFileSync(output, JSON.stringify(status, null, 2) + '\n');
console.log(`Status generated: ${output}`);
console.log(JSON.stringify(status, null, 2));
