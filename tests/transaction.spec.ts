import { expect, test } from '@playwright/test';
import { getJson } from '../src/apiClient';
import {
  confidentialTransactionId,
  historicalBlockHash,
  historicalBlockHeight,
} from '../src/fixtures';

test('includes the supplied confidential transaction in the block', async ({
  request,
}) => {
  const txids = await getJson(request, `block/${historicalBlockHash}/txids`);

  expect(Array.isArray(txids)).toBe(true);
  expect(txids).toContain(confidentialTransactionId);
});


test('returns the supplied transaction with inputs and outputs', async ({
  request,
}) => {
  const transaction = await getJson(request, `tx/${confidentialTransactionId}`);

  expect(transaction).toMatchObject({ txid: confidentialTransactionId });

  if (typeof transaction !== 'object' || transaction === null) {
    throw new Error('Expected the transaction response to be an object');
  }

  const tx = transaction as {
    txid?: unknown;
    vin?: unknown;
    vout?: unknown;
  };

  expect(tx.txid).toBe(confidentialTransactionId);

  const vin = tx.vin;
  const vout = tx.vout;

  if (!Array.isArray(vin) || !Array.isArray(vout)) {
    throw new Error('Expected vin and vout to be arrays');
  }

  expect(vin.length).toBeGreaterThan(0);
  expect(vout.length).toBeGreaterThan(0);
});

test('contains explicit and confidential Liquid output fields', async ({
  request,
}) => {
  const transaction = await getJson(request, `tx/${confidentialTransactionId}`);

  if (typeof transaction !== 'object' || transaction === null) {
    throw new Error('Expected the transaction response to be an object');
  }

  const vout = (transaction as { vout?: unknown }).vout;

  if (!Array.isArray(vout)) {
    throw new Error('Expected vout to be an array');
  }

  const hasExplicitOutput = vout.some(
    (output) =>
      typeof output === 'object' &&
      output !== null &&
      'value' in output &&
      'asset' in output,
  );

  const hasConfidentialOutput = vout.some(
    (output) =>
      typeof output === 'object' &&
      output !== null &&
      'valuecommitment' in output &&
      'assetcommitment' in output,
  );

  expect(hasExplicitOutput, 'Expected an output with value and asset').toBe(
    true,
  );
  expect(
    hasConfidentialOutput,
    'Expected an output with valuecommitment and assetcommitment',
  ).toBe(true);
});

test('confirms the transaction in the historical block', async ({ request }) => {
  const status = await getJson(
    request,
    `tx/${confidentialTransactionId}/status`,
  );

  if (typeof status !== 'object' || status === null) {
    throw new Error('Expected the status response to be an object');
  }

  expect(status).toMatchObject({
    confirmed: true,
    block_height: historicalBlockHeight,
    block_hash: historicalBlockHash,
  });
});
