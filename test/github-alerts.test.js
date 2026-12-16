import { test } from 'node:test';
import assert from 'node:assert/strict';

import { processAlertActions } from '../src/github-alerts.js';

test('recovery posts a comment before closing the GitHub issue', async () => {
  const requests = [];
  const savedStates = [];

  const action = {
    type: 'close',
    name: 'Uptime Alert Test Website',
    url: 'https://example.com',
    issueNumber: 101
  };

  const nextState = {
    [action.url]: {
      consecutiveFailures: 0,
      issueNumber: 101
    }
  };

  await processAlertActions({
    actions: [action],
    nextState,
    owner: 'test-owner',
    repo: 'test-repo',

    saveState: async state => {
      savedStates.push(structuredClone(state));
    },

    githubRequest: async (endpoint, options) => {
      requests.push({ endpoint, options });
      return {};
    }
  });

  assert.equal(requests.length, 2);

  assert.equal(
    requests[0].endpoint,
    '/repos/test-owner/test-repo/issues/101/comments'
  );
  assert.equal(requests[0].options.method, 'POST');

  const commentBody = JSON.parse(requests[0].options.body).body;

  assert.match(commentBody, /Website Recovered/);
  assert.match(commentBody, /Uptime Alert Test Website/);
  assert.match(commentBody, /https:\/\/example\.com/);

  assert.equal(
    requests[1].endpoint,
    '/repos/test-owner/test-repo/issues/101'
  );
  assert.equal(requests[1].options.method, 'PATCH');
  assert.deepEqual(
    JSON.parse(requests[1].options.body),
    { state: 'closed' }
  );

  assert.equal(nextState[action.url].issueNumber, null);
  assert.equal(savedStates.length, 1);
});
