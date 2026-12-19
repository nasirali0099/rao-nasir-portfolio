# Backend work samples

Run each example with Node.js 24. All examples use synthetic data, built-in modules and local assertions. No external service, credential or paid API is needed.

| Command | What to inspect |
| --- | --- |
| `node payment-events.mjs` | A transaction records each event once. A late success cannot undo a full refund. |
| `node order-report.mjs` | A covering index changes the query plan for a merchant report. The same 20 rows must be returned in the same order. |
| `node support-routing.mjs` | An injected classifier routes a request or falls back to human review. No automatic reply or refund is allowed. |

## Integration boundaries

The payment sample assumes trusted, normalized events for a single provider. A Laravel implementation would verify the original request using the provider SDK, enforce a unique provider and event pair, and lock the relevant transaction row. Partial refunds need a separate ledger.

The query example uses SQLite and 50,000 generated rows. Compare query plans against representative MySQL data before changing indexes. The plan demonstrates access paths and makes no production latency claim.

The support routing example uses a simulated model response. Its pattern filters illustrate basic input handling only. Use an approved data policy before sending any customer information to a real service.
