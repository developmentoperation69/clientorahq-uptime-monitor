import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

import { saveHistory } from '../src/history.js';

test('saveHistory stores report and removes entries older than 7 days', async () => {
  const directory = await fs.mkdtemp(
    path.join(os.tmpdir(), 'uptime-history-')
  );

  const historyFile = path.join(directory, 'history.json');

  try {
    const oldHistory = [
      {
        checkedAt: '2026-12-01T10:00:00.000Z',
        results: [],
        certificates: []
      }
    ];

    await fs.writeFile(
      historyFile,
      JSON.stringify(oldHistory)
    );

    const report = {
      checkedAt: new Date().toISOString(),
      results: [
        {
          name: 'Example Website',
          url: 'https://example.com',
          success: true,
          statusCode: 200,
          responseTimeMs: 250,
          error: null
        }
      ],
      certificates: [
        {
          hostname: 'example.com',
          daysRemaining: 80,
          warning: false,
          error: null
        }
      ]
    };

    const history = await saveHistory(report, historyFile);

    assert.equal(history.length, 1);
    assert.equal(history[0].results[0].success, true);
    assert.equal(history[0].results[0].responseTimeMs, 250);
    assert.equal(history[0].certificates[0].daysRemaining, 80);

    const saved = JSON.parse(
      await fs.readFile(historyFile, 'utf8')
    );

    assert.equal(saved.length, 1);
  } finally {
    await fs.rm(directory, { recursive: true, force: true });
  }
});
