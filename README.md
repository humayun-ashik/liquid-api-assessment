# Liquid API Assessment

Small, read-only API test suite for Blockstream’s Liquid mainnet Esplora API. It checks a fixed historical block and transaction, Liquid output fields, negative requests, and the changing chain tip.

## Quick start

Requirements: Node.js `v26.3.1` and npm `11.16.0`. Verified on macOS `26.7.3`; Windows and Linux have not been verified.

Clone the repository and install its locked dependencies:

```bash
git clone https://github.com/humayun-ashik/liquid-api-assessment.git
cd liquid-api-assessment
npm ci
npm run typecheck
npm test
npm run test:report
```

To run one test file:

```bash
npx playwright test tests/blocks.spec.ts
```

Playwright is used for its test runner, API request fixture, assertions, and HTML report. These tests call the API directly; no browser binaries are required.

## What’s tested

The suite currently contains 10 tests, run with one worker:

| Area | Checks |
| --- | --- |
| Block | Resolve the historical height to its expected hash; check block identity and count; compare the transaction ID list length with `tx_count`, then validate IDs and uniqueness. |
| Transaction | Check block membership, input/output shapes and field types, explicit and confidential output fields, and confirmation status. |
| Edge cases | Check malformed block and transaction IDs, a valid-format missing block hash, and the current tip height format. |

The historical fixtures are defined in `src/fixtures/liquid-fixtures.ts`. The supplied block is at height `3000009`; the supplied confidential transaction belongs to that block. For current tip height, tests check the response format rather than a fixed value.

Liquid may expose an output’s amount and asset explicitly or as commitments. A commitment means the value is hidden; it is never treated as zero. This project does not unblind outputs or verify cryptographic proofs.

## Project layout

```text
📦 liquid-api-assessment/
├─ src/
│  ├─ api/
│  │  └─ api-client.ts            # Shared GET and JSON response handling
│  ├─ config/
│  │  └─ config.ts                # API URL and timeout
│  ├─ fixtures/
│  │  └─ liquid-fixtures.ts       # Historical block and transaction fixtures
│  └─ validation/
│     └─ response-checks.ts       # Runtime response validation helpers
├─ docs/
│  ├─ evidence/
│  │  └─ postman-transaction-response.png
│  └─ manual-testing.md           # Postman charters, run record, and follow-ups
├─ tests/
│  ├─ blocks.spec.ts
│  ├─ transactions.spec.ts
│  └─ edge-cases.spec.ts
├─ .gitignore
├─ package.json
├─ package-lock.json
├─ playwright.config.ts
├─ README.md
└─ tsconfig.json
```

## Configuration and request behavior

The default base URL is `https://blockstream.info/liquid/api/`. To override it, set `LIQUID_API_URL` to a base URL ending in `/`:

```bash
LIQUID_API_URL=https://blockstream.info/liquid/api/ npm test
```

Requests have a 15-second timeout. The suite uses one worker and does not retry requests. The shared API client checks the expected HTTP status and, for JSON requests, the content type; failures include endpoint and response context where available.

## Continuous integration

Pushes and pull requests run dependency installation and TypeScript typechecking without calling the public API. The live API suite has no schedule and runs only when manually started from GitHub Actions with **Run live API tests** enabled. It uses one worker and does not retry requests.

## Latest execution

The previous full run completed with **11 passed, 0 failed** before the latest test updates. The current 10-test suite has not been run yet; record its timestamp, timezone, and passed/failed/skipped counts after running it.

## Manual exploration and submission

The latest Postman run and two exploration charters are documented in [`docs/manual-testing.md`](docs/manual-testing.md). The run export records ten requests: six returned 200, three returned 400, and one returned 404. The note records that the all-zero block hash returned 404, while the separate missing-resource request used an unresolved placeholder and returned 400. The run export does not contain response bodies.

Before submission, verify the project from a clean clone and record the final test timestamp and timezone. The assessment asks for a GitHub repository URL and final commit SHA, with reviewer access confirmed.

## AI assistance

Codex assisted with setup guidance, and README drafting.