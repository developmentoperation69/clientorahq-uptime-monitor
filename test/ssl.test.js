
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkCertificate } from '../src/ssl.js';

test('HTTPS certificate with more than 21 days remaining is healthy', async () => {
  const result = await checkCertificate('example.com', {
    getCertificate: async () => ({
      valid_to: new Date(
        Date.now() + 60 * 24 * 60 * 60 * 1000
      ).toISOString()
    })
  });

  assert.equal(result.warning, false);
  assert.ok(result.daysRemaining >= 59);
});

test('certificate expiring in less than 21 days generates warning', async () => {
  const result = await checkCertificate('example.com', {
    getCertificate: async () => ({
      valid_to: new Date(
        Date.now() + 10 * 24 * 60 * 60 * 1000
      ).toISOString()
    })
  });

  assert.equal(result.warning, true);
  assert.ok(result.daysRemaining <= 10);
});

test('expired certificate generates warning', async () => {
  const result = await checkCertificate('example.com', {
    getCertificate: async () => ({
      valid_to: new Date(
        Date.now() - 24 * 60 * 60 * 1000
      ).toISOString()
    })
  });

  assert.equal(result.warning, true);
  assert.ok(result.daysRemaining < 0);
});
