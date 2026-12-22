import { expect, test } from '@playwright/test';
import { getJson, getResponse } from '../src/api/api-client';
import {
  requireArray,
  requireHexString,
  requireNonNegativeInteger,
  requireRecord,
} from '../src/validation/response-checks';
import {
  historicalBlockHash,
  historicalBlockHeight,
} from '../src/fixtures/liquid-fixtures';

test('resolves the historical Liquid block height to its expected hash', async ({
  request,
}) => {
  const response = await getResponse(
    request,
    `block-height/${historicalBlockHeight}`,
  );

  const hash = requireHexString(
    (await response.text()).trim(),
    'Historical block hash',
    32,
  );
  expect(hash).toBe(historicalBlockHash);
});

test('returns the expected historical block details', async ({ request }) => {
  const block = requireRecord(
    await getJson(request, `block/${historicalBlockHash}`),
    'Historical block response',
  );

  expect(block.id).toBe(historicalBlockHash);
  expect(
    requireNonNegativeInteger(block.height, 'Block height'),
  ).toBe(historicalBlockHeight);
  expect(requireNonNegativeInteger(block.tx_count, 'Block tx_count')).toBe(3);
});

test('returns unique transaction IDs matching the block transaction count', async ({
  request,
}) => {
  // Fetch independently so this test does not depend on the block-details test.
  const block = requireRecord(
    await getJson(request, `block/${historicalBlockHash}`),
    'Historical block response',
  );
  const txCount = requireNonNegativeInteger(block.tx_count, 'Block tx_count');
  const txids = requireArray(
    await getJson(request, `block/${historicalBlockHash}/txids`),
    'Block transaction IDs',
  ).map((txid, index) =>
    requireHexString(txid, `Block transaction ID at index ${index}`, 32),
  );

  expect(txids.length, 'Transaction list length should match block tx_count').toBe(
    txCount,
  );
  expect(new Set(txids).size, 'Transaction IDs should be unique').toBe(
    txids.length,
  );
});
