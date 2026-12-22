# Manual API Exploration

## Run details

- **Latest run:** 23 Dec 2026, 02:19:03–02:19:07 (UTC+06:00, Dhaka), Postman Collection Runner
- **Base URL:** `https://blockstream.info/liquid/api`
- **API reference:** [Blockstream Esplora API](https://github.com/Blockstream/esplora/blob/master/API.md)
- **Evidence:** [Latest Postman run](../Liquid%20Esplora.postman_test_run.json) · [Postman collection](../Liquid%20Esplora.postman_collection.json)
- **Run outcome:** 10 GET requests; 6 returned HTTP 200, 3 returned HTTP 400, and 1 returned HTTP 404. No Postman assertions were defined.

The latest run export includes request URLs and statuses but no response bodies. The collection has a saved `Block not found` Example for the all-zero block hash.

## Exploration charters

### 1. Follow a block and inspect a transaction

- **Question:** Can I follow a height through block details and transaction lookup, including Liquid output fields and confirmation?
- **Requests:** `/blocks/tip/height`, `/block-height/{height}`, `/block/{hash}`, `/block/{hash}/txids`, `/tx/{txid}`, `/tx/{txid}/status`.
- **Evidence:** Matching height/hash, transaction membership, explicit and commitment output fields, and confirmation details.

### 2. Check invalid and missing inputs

- **Question:** Does the API distinguish malformed identifiers from a valid-format identifier with no matching block?
- **Requests:** non-numeric height, malformed block hash, malformed transaction ID, and valid-format nonexistent block hash.
- **Evidence:** Status and response body for each request, distinguishing malformed from not found.

## Request results

| # | Request and input | Expected | Latest run | Response evidence |
|---|---|---|---|---|
| 1 | `GET /blocks/tip/height` | Current height as an integer | 200 | Body not included in run export. |
| 2 | `GET //block-height/4200018` | Resolve height to hash | 200 | Body not included; request has a double slash. |
| 3 | `GET /block/4f6ea38a…7e4c2119` | Block details for the resolved hash | 200 | Body not included. |
| 4 | `GET /block/4f6ea38a…7e4c2119/txids` | Transaction ID list | 200 | Body not included. |
| 5 | `GET /tx/8de0de15…01d86cb7` | Transaction details and Liquid outputs | 200 | Body not included. |
| 6 | `GET /tx/8de0de15…01d86cb7/status` | Status for the same transaction | 200 | Body not included; same txid as request 5. |
| 7 | `GET //block-height/K0000939233` | Reject a non-numeric height | 400 | Body not included in run export. |
| 8 | `GET /block/0000…0000` (64 zeroes; labeled malformed) | Reject malformed hash | 404 | The hash is valid-format; this is a missing-resource response, not malformed-input behavior. |
| 9 | `GET /block/%7B%7Bnon_existent_hash%7D%7D` (unresolved template) | Return not found | 400 | The placeholder was URL-encoded instead of replaced with a 64-character hex hash. |
| 10 | `GET /tx/5ce71ca4…f7c99ku` | Reject malformed transaction ID | 400 | Body not included in run export. |

## Documented observations

1. **Related lookup requests:** The latest run uses height `4200018`, block hash `4f6ea38a…7e4c2119` for details and txids, and transaction ID `8de0de15…01d86cb7` for details and status. All six returned 200. The run has no response bodies, so it does not verify response relationships or transaction membership.
2. **Malformed versus missing:** The 64-zero hash is valid-format and returned 404, so it provides missing-resource evidence despite being labeled malformed. The separate missing-resource request sent the literal unresolved `{{non_existent_hash}}` placeholder and returned 400. Replace the placeholder with a valid 64-character hex value before rerunning. A genuinely malformed block-hash request is still needed.
3. **Output evidence:** The latest transaction request returned 200, but its response body was not saved. The run does not show explicit and confidential `vout` fields for this transaction or the supplied historical fixture.

### Charter conclusions

- **Charter 1:** Related requests returned 200 and reused the same block hash and transaction ID. Response relationships, transaction membership, and output fields remain unverified because the run export has no bodies.
- **Charter 2:** The malformed height and transaction ID returned 400. The 64-zero hash returned 404 as a missing resource. The unresolved placeholder returned 400, so that request did not test a valid-format missing identifier.

**Confirmed API defects:** None observed.
