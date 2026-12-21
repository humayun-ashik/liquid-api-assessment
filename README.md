# Liquid API Assessment

This project contains a small TypeScript API test suite for the public Blockstream Liquid mainnet Esplora API. It uses read-only `GET` requests to check a supplied historical block, a confidential transaction, negative inputs, and the changing chain tip.

## Tools and prerequisites

- Node.js `v26.3.1`
- npm `11.16.0`
- TypeScript
- Playwright Test

No browser binaries are needed: Playwright is used as an API test runner, and requests are sent directly to the API.

## Setup and run

From the repository directory:

```bash
npm ci
npm run typecheck
npm test
npm run test:report
```

To run a single file:

```bash
npx playwright test tests/block.spec.ts
```

The HTML report is generated in `playwright-report/` after the test run. `npm run test:report` opens the latest report.

## Configuration

The default API base URL is:

```text
https://blockstream.info/liquid/api/
```

To override it, set `LIQUID_API_URL` to a base URL ending in `/` before running the tests. For example:

```bash
LIQUID_API_URL=https://blockstream.info/liquid/api/ npm test
```

Requests use a 15-second timeout. Tests run with one worker to keep public API traffic sequential. There are no automatic retries; this avoids hiding assertion failures or repeatedly polling the public service. Request failures include endpoint and response context where available.

## Project structure

```text
src/
  apiClient.ts       Shared GET and JSON response handling
  config.ts          API URL and timeout
  fixtures.ts        Historical Liquid block and transaction fixtures
tests/
  block.spec.ts      Historical block lookup, details, and transaction IDs
  transaction.spec.ts Transaction membership, structure, Liquid outputs, and status
  negative-test.spec.ts Malformed input, missing block, and changing tip height
```

## Coverage and test data

The suite has 11 automated tests:

- Historical block height resolves to the supplied hash.
- Block details match the supplied ID, height, and transaction count.
- The block returns three unique transaction IDs with valid ID formatting.
- The supplied confidential transaction appears in that block and has inputs and outputs.
- The transaction includes both explicit and confidential output field forms.
- The transaction status is confirmed in the supplied historical block.
- Malformed block hash and transaction ID requests are rejected.
- A valid-format but missing block hash returns not found.
- The current tip height is returned as an integer without assuming a fixed value.

The historical height, hash, and transaction ID are stored in `src/fixtures.ts`. The latest height is checked dynamically because it changes over time. Confidential output commitments are treated as hidden values, not as zero. These tests do not unblind amounts or verify cryptographic proofs.

## Latest execution

The latest full run was reported as **11 passed, 0 failed**. The exact execution timestamp and timezone were not recorded and should be added after the next run.

## Manual API exploration

Manual exploration charters, request evidence, observations, and follow-up decisions are still to be added in `docs/manual-testing.md`.

## Limitations and next steps

- The automated suite calls a public service, so service outages or rate limits can affect live results.
- Manual exploration evidence and investigation conclusions are not yet documented.
- Add a direct comparison between the transaction-list length and the block's `tx_count` response.
- Run and record a clean-clone verification before submission.
- Publish the repository, confirm reviewer access, then provide its URL and final commit SHA through the recruitment channel.

## AI assistance

Codex was used for setup guidance and project documentation.