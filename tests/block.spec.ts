import { expect, test } from '@playwright/test';
import { getJson, getResponse } from '../src/apiClient';
import {
  historicalBlockHash,
  historicalBlockHeight,
} from '../src/fixtures';

test('resolves the historical Liquid block height to its expected hash', async ({
  request,
}) => {
  const response = await getResponse(
    request,
    `block-height/${historicalBlockHeight}`,
  );

  const hash = (await response.text()).trim();
  expect(hash).toBe(historicalBlockHash);
  expect(hash).toMatch(/^[0-9a-f]{64}$/i);
});

test('returns the expected historical block details', async ({ request }) => {
  const block = await getJson(request, `block/${historicalBlockHash}`);

  expect(block).toMatchObject({
    id: historicalBlockHash,
    height: historicalBlockHeight,
    tx_count: 3,
  });
});


test('returns three unique transaction IDs for the historical block', async ({
  request,
}) => {
  const txids = await getJson(request, `block/${historicalBlockHash}/txids`);

  expect(Array.isArray(txids)).toBe(true);
  expect(txids).toHaveLength(3);

  if (!Array.isArray(txids)) {
    throw new Error('Expected the transaction ID response to be an array');
  }

  expect(new Set(txids).size).toBe(txids.length);

  for (const txid of txids) {
    expect(typeof txid).toBe('string');
    expect(txid).toMatch(/^[0-9a-f]{64}$/i);
  }
});
