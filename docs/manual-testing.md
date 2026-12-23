# Manual API Exploration

## Run details

- **Latest run:** 23 Dec 2026, 15:19:05–15:19:09 (UTC+06:00, Dhaka), Postman Collection Runner
- **Base URL:** `https://blockstream.info/liquid/api`
- **API reference:** [Blockstream Esplora API](https://github.com/Blockstream/esplora/blob/master/API.md)
- **Evidence:** [Latest Postman run](../Liquid%20Esplora.postman_test_run.json) · [Postman collection with saved response Examples](../Liquid%20Esplora.postman_collection.json)
- **Run outcome:** 10 GET requests; 6 returned HTTP 200, 3 returned HTTP 400, and 1 returned HTTP 404. No Postman assertions were defined.

The run export has request URLs and statuses but no response bodies. Saved collection Examples captured shortly before this run contain the historical fixture response bodies described below.

## Exploration charters

### 1. Trace the fixed Liquid fixture

- **Question:** Do the supplied historical height, block, transaction list, transaction, and status agree?
- **Requests:** `GET /block-height/3000009`, block details and txids using the supplied block hash, and transaction details/status using the supplied confidential transaction ID.
- **Evidence:** Matching block hash, height, tx count, transaction membership, output forms, and confirmation details.

### 2. Distinguish malformed and missing inputs

- **Question:** Does Liquid Esplora distinguish invalid syntax from a valid-format identifier with no matching resource?
- **Requests:** Non-numeric height, malformed block hash, malformed transaction ID, and a valid-format nonexistent block hash.
- **Evidence:** Status codes and response bodies that distinguish HTTP 400 input errors from HTTP 404 missing resources.

## Request results

| # | Request and input | Expected | Latest run | Response evidence |
|---|---|---|---|---|
| 1 | `GET /blocks/tip/height` | Current height is an integer | 200 | Body not included in run export. |
| 2 | `GET //block-height/3000009` | Return supplied hash | 200 | Saved Example returns `641d48c6…de97e78`; request has a double slash. |
| 3 | `GET /block/641d48c6…de97e78` | Height 3000009 and `tx_count: 3` | 200 | Saved Example `id` matches the supplied hash; height is `3000009`, `tx_count` is `3`. |
| 4 | `GET /block/641d48c6…de97e78/txids` | Three unique IDs including the fixture txid | 200 | Saved Example has 3 IDs and includes `5ce71ca4…c94b7`. |
| 5 | `GET /tx/5ce71ca4…c94b7` | Transaction details with both Liquid output forms | 200 | Saved Example has 2 outputs with value/asset commitments and one explicit fee output (`value: 249`, with an asset ID). |
| 6 | `GET /tx/5ce71ca4…c94b7/status` | Confirmed in the historical block | 200 | Saved Example says confirmed at height `3000009` with the supplied block hash. |
| 7 | `GET //block-height/K0000939233` | Reject non-numeric height | 400 | Saved Example body: `Invalid number`. |
| 8 | `GET /block/not-a-valid-block-hash` | Reject malformed hash | 400 | Saved Example body: `Invalid hex string`. |
| 9 | `GET /block/0000…0000` (64 zeroes) | Return not found for valid-format hash | 404 | Saved Example body: `Block not found`. |
| 10 | `GET /tx/5ce71ca4…f7c99ku` | Reject malformed transaction ID | 400 | Saved Example body: `Invalid hex string`. |

## Documented observations

1. **Fixed fixture chain:** The latest run uses the assignment’s height `3000009`, supplied block hash, and supplied transaction ID. All six related requests returned 200. Saved Examples confirm the block’s three txids include the supplied transaction, show two confidential outputs and one explicit fee output, and confirm the transaction in the same block.
2. **Observation → follow-up:** The `not-a-valid-block-hash` input returned 400 with `Invalid hex string`; the 64-zero hash returned 404 with `Block not found`. These requests now distinguish malformed input from a valid-format missing resource.
3. **Evidence limitation:** Saved collection Examples provide response bodies, but the latest run export itself records only URLs, statuses, and timings.

### Charter conclusions

- **Charter 1:** The saved fixture Examples agree on block hash, height, tx count, transaction membership, output forms, and confirmation. The latest run returned 200 for each related request.
- **Charter 2:** The malformed height, block hash, and transaction ID returned 400; the valid-format 64-zero block hash returned 404. The saved error Examples distinguish malformed input from a missing resource.

**Confirmed API defects:** None observed.
