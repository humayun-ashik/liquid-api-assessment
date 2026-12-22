# Liquid API Assessment

A small, read-only API test framework for Blockstream’s Liquid mainnet Esplora API. It is written in TypeScript and uses Playwright Test for HTTP requests, assertions, and reporting. No browser UI is used.

## Quick start

Requirements: Node.js `v26.3.1` and npm `11.16.0`. Verified on macOS `26.7.3`; Windows and Linux have not been verified.

```bash
# Clone the repository
git clone https://github.com/humayun-ashik/liquid-api-assessment.git

# Enter the project directory
cd liquid-api-assessment

# Install the locked dependencies
npm ci

# Check TypeScript
npm run typecheck

# Run all tests
npm test

# Open the HTML report
npm run test:report
```

To run one test file:

```bash
npx playwright test tests/blocks.spec.ts
```

## Coverage and test data

The suite contains 10 tests and runs sequentially with one worker.

| Area | Coverage |
| --- | --- |
| Block | Resolve the fixed historical height to its expected hash; check block identity, height and `tx_count`; compare the txid list length with `tx_count`; validate txid format and uniqueness. |
| Transaction | Check the supplied transaction’s block membership, input/output shapes, explicit and confidential output fields, and confirmation status. |
| Edge cases | Check malformed block and transaction IDs, a valid-format missing block hash, and the changing tip height. |

Stable historical fixtures are in `src/fixtures/liquid-fixtures.ts`: Liquid block height `3000009`, its expected hash, and the supplied confidential transaction ID. The tip height is checked for integer format and is never hard-coded. One-off negative inputs stay close to their tests. The 64-zero block hash is syntactically valid and is used as a missing-resource case, not as malformed input.

Liquid outputs may expose value and asset explicitly or use commitments. A hidden amount is never treated as zero. The tests do not unblind outputs or verify cryptographic proofs.

## Architecture

This is a lightweight layered API test framework. Playwright runs the scenarios; tests use shared fixtures, the API client, and runtime response checks.

```mermaid
flowchart LR
  config[Playwright configuration] --> tests[Test scenarios]
  fixtures[Historical fixtures] --> tests
  tests --> client[Shared API client]
  client --> api[Liquid Esplora API]
  api --> client
  client --> tests
  tests --> validation[Runtime validation helpers]
```

## Project layout

```text
📦 liquid-api-assessment/
├─ .github/
│  └─ workflows/
│     └─ ci.yml                    # Typecheck on pushes/PRs; opt-in live API tests
├─ src/
│  ├─ api/api-client.ts            # Shared GET and JSON response handling
│  ├─ config/config.ts             # API URL and timeout
│  ├─ fixtures/liquid-fixtures.ts  # Historical block and transaction fixtures
│  └─ validation/response-checks.ts # Runtime response validation helpers
├─ tests/
│  ├─ blocks.spec.ts
│  ├─ transactions.spec.ts
│  └─ edge-cases.spec.ts
├─ docs/
│  ├─ evidence/postman-transaction-response.png
│  └─ manual-testing.md
├─ Liquid Esplora.postman_collection.json
├─ Liquid Esplora.postman_test_run.json
├─ package.json
├─ package-lock.json
├─ playwright.config.ts
├─ README.md
└─ tsconfig.json
```

## Configuration and public-service behavior

The default base URL is `https://blockstream.info/liquid/api/`. To override it, set `LIQUID_API_URL` to a base URL ending in `/`:

```bash
LIQUID_API_URL=https://blockstream.info/liquid/api/ npm test
```

Requests have a 15-second timeout. The suite uses one worker and does not retry. The shared API client checks expected status codes and JSON content types and reports endpoint and response context for failures. Tests make low-volume GET requests only. If the public API returns a rate-limit response, stop and follow its `Retry-After` guidance before rerunning. If the service is unavailable, live tests fail with the request error; no mocked results are reported as live checks.

## Continuous integration

Pushes and pull requests run dependency installation and TypeScript typechecking without calling the public API. The live API suite has no schedule and runs only when manually started from GitHub Actions with **Run live API tests** enabled.

## Latest execution

The last completed full run had **10 passed, 0 failed, 0 skipped**. Its timestamp and timezone were not recorded. Since the latest test updates, TypeScript typechecking and the focused transaction test have passed; the full 10-test suite has not been rerun.

## Manual exploration

- [Manual testing note](docs/manual-testing.md)
- [Latest Postman run export](Liquid%20Esplora.postman_test_run.json)
- [Postman collection export](Liquid%20Esplora.postman_collection.json)

The latest Postman run contains 10 requests: six returned 200, three returned 400, and one returned 404. The run export has no response bodies. The note records that the all-zero hash returned 404, while the separate missing-resource request used an unresolved placeholder and returned 400.

## Limitations

Live tests depend on the public Liquid API and do not retry requests. The project does not unblind confidential outputs or verify cryptographic proofs. 

## Reused code and AI assistance

No test or application code was copied from another project. The project uses the packages listed in `package.json`. Codex assisted with setup, and documentation. I reviewed the changes, ran TypeScript typechecking, and ran the focused transaction test.
