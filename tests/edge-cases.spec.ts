import { expect, test } from '@playwright/test';
import { getResponse } from '../src/api/api-client';

test('rejects a malformed block hash', async ({ request }) => {
  const malformedHash = 'not-a-valid-block-hash';
  const endpoint = `block/${malformedHash}`;
  const response = await getResponse(request, endpoint, 400);

  const body = await response.text();

  expect(
    body.length,
    `Expected an error response body, received: ${body.slice(0, 300)}`,
  ).toBeGreaterThan(0);
});

test('returns not found for a valid-format but nonexistent block hash', async ({
  request,
}) => {
  // Valid 64-character hexadecimal format; chosen as a synthetic test value.
  const missingHash = '0'.repeat(64);
  const endpoint = `block/${missingHash}`;
  const response = await getResponse(request, endpoint, 404);

  const body = await response.text();

  expect(
    body.length,
    `Expected an error response body, received: ${body.slice(0, 300)}`,
  ).toBeGreaterThan(0);
});

test('returns the current Liquid tip height as an integer', async ({
  request,
}) => {
  const endpoint = 'blocks/tip/height';
  const response = await getResponse(request, endpoint);
  expect(response.headers()['content-type']).not.toContain('text/html');

  const body = (await response.text()).trim();

  expect(body, 'Expected the tip height to contain only digits').toMatch(
    /^\d+$/,
  );
});

test('rejects a malformed transaction ID', async ({ request }) => {
  const malformedTxid = 'not-a-valid-transaction-id';
  const endpoint = `tx/${malformedTxid}`;
  const response = await getResponse(request, endpoint, 400);

  const body = await response.text();

  expect(
    body.length,
    `Expected an error response body, received: ${body.slice(0, 300)}`,
  ).toBeGreaterThan(0);
});
