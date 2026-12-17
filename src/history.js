import fs from 'node:fs/promises';
import path from 'node:path';

const HISTORY_RETENTION_MS = 8 * 24 * 60 * 60 * 1000;

export async function saveHistory(report, historyFile) {
  const directory = path.dirname(historyFile);

  await fs.mkdir(directory, { recursive: true });

  let history = [];

  try {
    history = JSON.parse(
      await fs.readFile(historyFile, 'utf8')
    );
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }

  const snapshot = {
    checkedAt: report.checkedAt,
    results: report.results.map(result => ({
      name: result.name,
      url: result.url,
      success: result.success,
      statusCode: result.statusCode,
      responseTimeMs: result.responseTimeMs,
      error: result.error
    })),
    certificates: report.certificates.map(cert => ({
      hostname: cert.hostname,
      daysRemaining: cert.daysRemaining,
      warning: cert.warning,
      error: cert.error
    }))
  };

  history.push(snapshot);

  const cutoff = Date.now() - HISTORY_RETENTION_MS;

  history = history.filter(item => {
    return new Date(item.checkedAt).getTime() >= cutoff;
  });

  const temporaryFile = `${historyFile}.tmp`;

  await fs.writeFile(
    temporaryFile,
    JSON.stringify(history, null, 2) + '\n'
  );

  await fs.rename(temporaryFile, historyFile);

  return history;
}
