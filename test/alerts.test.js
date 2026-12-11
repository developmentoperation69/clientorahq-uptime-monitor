
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluateAlerts } from '../src/alerts.js';

const website = {
  name: 'Uptime Alert Test Website',
  url: 'https://developmentoperation69.github.io/uptime-alert-test/',
  success: false,
  statusCode: 503,
  error: 'Service Unavailable'
};

test('first failure does not create an alert', () => {
  const { nextState, actions } = evaluateAlerts([website]);

  assert.equal(nextState[website.url].consecutiveFailures, 1);
  assert.equal(actions.length, 0);
});

test('second consecutive failure creates one alert', () => {
  const previousState = {
    [website.url]: {
      consecutiveFailures: 1,
      issueNumber: null
    }
  };

  const { actions } = evaluateAlerts([website], previousState);

  assert.equal(actions.length, 1);
  assert.equal(actions[0].type, 'open');
});

test('third failure does not create duplicate alert', () => {
  const previousState = {
    [website.url]: {
      consecutiveFailures: 2,
      issueNumber: 101
    }
  };

  const { actions, nextState } = evaluateAlerts([website], previousState);

  assert.equal(actions.length, 0);
  assert.equal(nextState[website.url].issueNumber, 101);
});

test('recovery closes existing issue and resets failures', () => {
  const previousState = {
    [website.url]: {
      consecutiveFailures: 3,
      issueNumber: 101
    }
  };

  const recoveredWebsite = {
    ...website,
    success: true,
    statusCode: 200,
    error: null
  };

  const { actions, nextState } = evaluateAlerts(
    [recoveredWebsite],
    previousState
  );

  assert.equal(actions.length, 1);
  assert.equal(actions[0].type, 'close');
  assert.equal(actions[0].issueNumber, 101);
  assert.equal(nextState[website.url].consecutiveFailures, 0);
  assert.equal(nextState[website.url].issueNumber, null);
});
