import { expect, test } from '@playwright/test';
import { getJson } from '../src/api/api-client';
import {
  confidentialTransactionId,
  historicalBlockHash,
  historicalBlockHeight,
} from '../src/fixtures/liquid-fixtures';
import {
  requireArray,
  requireHexString,
  requireNonNegativeInteger,
  requireRecord,
  requireString,
} from '../src/validation/response-checks';

test('includes the supplied confidential transaction in the block', async ({
  request,
}) => {
  const txids = requireArray(
    await getJson(request, `block/${historicalBlockHash}/txids`),
    'Block transaction IDs',
  ).map((txid, index) =>
    requireHexString(txid, `Block transaction ID at index ${index}`, 32),
  );

  expect(txids).toContain(confidentialTransactionId);
});

test('validates supplied transaction inputs, outputs, and Liquid value forms', async ({
  request,
}) => {
  const transaction = requireRecord(
    await getJson(request, `tx/${confidentialTransactionId}`),
    'Transaction response',
  );
  expect(
    requireHexString(transaction.txid, 'Transaction txid', 32),
  ).toBe(confidentialTransactionId);

  const vin = requireArray(transaction.vin, 'Transaction vin');
  const vout = requireArray(transaction.vout, 'Transaction vout');
  expect(vin.length, 'Expected at least one transaction input').toBeGreaterThan(0);
  expect(vout.length, 'Expected at least one transaction output').toBeGreaterThan(0);

  for (const [index, rawInput] of vin.entries()) {
    const input = requireRecord(rawInput, `Transaction vin[${index}]`);
    requireHexString(input.txid, `Transaction vin[${index}].txid`, 32);
    requireNonNegativeInteger(input.vout, `Transaction vin[${index}].vout`);
  }

  const outputs = vout.map((rawOutput, index) => {
    const output = requireRecord(rawOutput, `Transaction vout[${index}]`);
    requireHexString(output.scriptpubkey, `Transaction vout[${index}].scriptpubkey`);
    expect(
      requireString(
        output.scriptpubkey_type,
        `Transaction vout[${index}].scriptpubkey_type`,
      ).length,
    ).toBeGreaterThan(0);

    if ('value' in output) {
      requireNonNegativeInteger(output.value, `Transaction vout[${index}].value`);
    }
    if ('asset' in output) {
      requireHexString(output.asset, `Transaction vout[${index}].asset`, 32);
    }
    if ('valuecommitment' in output) {
      requireHexString(
        output.valuecommitment,
        `Transaction vout[${index}].valuecommitment`,
        33,
      );
    }
    if ('assetcommitment' in output) {
      requireHexString(
        output.assetcommitment,
        `Transaction vout[${index}].assetcommitment`,
        33,
      );
    }
    return output;
  });

  const hasExplicitOutput = outputs.some(
    (output) => 'value' in output && 'asset' in output,
  );
  const hasConfidentialOutput = outputs.some(
    (output) => 'valuecommitment' in output && 'assetcommitment' in output,
  );

  expect(hasExplicitOutput, 'Expected an output with value and asset').toBe(true);
  expect(
    hasConfidentialOutput,
    'Expected an output with valuecommitment and assetcommitment',
  ).toBe(true);
});

test('confirms the transaction in the historical block', async ({ request }) => {
  const status = requireRecord(
    await getJson(request, `tx/${confidentialTransactionId}/status`),
    'Transaction status response',
  );

  expect(status).toMatchObject({
    confirmed: true,
    block_height: historicalBlockHeight,
    block_hash: historicalBlockHash,
  });
});
