import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { runMonitor } from './check.js';
import { evaluateAlerts } from './alerts.js';
import { processAlertActions } from './github-alerts.js';
import { saveHistory } from './history.js';

const ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..'
);

const STATE_FILE = path.join(ROOT, 'state', 'monitor-state.json');
const HISTORY_FILE = path.join(ROOT, 'state', 'uptime-history.json');

async function saveState(state) {
  const temporaryFile = `${STATE_FILE}.tmp`;

  await fs.writeFile(
    temporaryFile,
    JSON.stringify(state, null, 2) + '\n'
  );

  await fs.rename(temporaryFile, STATE_FILE);
}

async function githubRequest(endpoint, options = {}) {
  const token = process.env.GITHUB_TOKEN;

  if (!token) {
    throw new Error('GITHUB_TOKEN environment variable is missing');
  }

  const response = await fetch(
    `https://api.github.com${endpoint}`,
    {
      ...options,
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${token}`,
        'X-GitHub-Api-Version': '2022-11-28',
        'Content-Type': 'application/json',
        ...options.headers
      }
    }
  );

  if (!response.ok) {
    const details = await response.text();
    throw new Error(`GitHub API error ${response.status}: ${details}`);
  }

  if (response.status === 204) return null;

  return response.json();
}

async function main() {
  const repository = process.env.GITHUB_REPOSITORY;

  if (!repository) {
    throw new Error('GITHUB_REPOSITORY environment variable is missing');
  }

  let previousState = {};

  try {
    previousState = JSON.parse(
      await fs.readFile(STATE_FILE, 'utf8')
    );
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }

  const report = await runMonitor();

  await saveHistory(report, HISTORY_FILE);

  const { nextState, actions } = evaluateAlerts(
    report.results,
    previousState
  );

  const [owner, repo] = repository.split('/');

  await processAlertActions({
    actions,
    nextState,
    saveState,
    githubRequest,
    owner,
    repo
  });

  await saveState(nextState);

  console.log(`Monitoring completed: ${report.total} websites`);
  console.log(`Successful: ${report.successful}`);
  console.log(`Failed: ${report.failed}`);
  console.log(`GitHub alert actions: ${actions.length}`);

  if (report.failed > 0) {
    process.exitCode = 1;
  }
}

main().catch(error => {
  console.error('Monitoring and alerting failed:', error.message);
  process.exitCode = 1;
});
