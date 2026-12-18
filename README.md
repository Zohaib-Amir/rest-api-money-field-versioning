# rest-api-money-field-versioning

A TypeScript Fastify orders API that changes its money format without breaking v1 clients.
v1 summed float dollars, so a 0.10 + 0.20 cart had `total: 0.30000000000000004`. v2 returns
`{ "amount": 30, "currency": "USD" }` in integer minor units. v1 now returns `total: 0.3`, built from
the same domain model by `src/v1-adapter.ts`, with `Deprecation` (RFC 9745) and `Sunset` (RFC 8594)
headers on every response. A React `OrderTotal` component reads v2. Sample orders are simulated.
Needs Node 22.13+.

```sh
npm install
npm test            # all tests: v1 contract, v2, money, React
npm run demo        # v1 vs v2 output for the same orders
npm run demo:break  # swaps in an adapter that renames `total`; exits 1
npm start           # http://127.0.0.1:3000/v2/orders/ord_1001
```

`test/v1.contract.test.ts` is a frozen JSON Schema contract for v1. It passes against the current
code, and `demo:break` fails it with `(root) must have required property 'total'`.

## Why an adapter, and when v1 goes away

Forking the v1 handler would leave two copies of the order logic, one still doing float math.
Instead the domain holds integer minor units, v2 serializes it directly, and v1 is one mapping
function at the edge. Totals are computed once, so v1 and v2 cannot disagree (a test checks this).
Removing v1 means deleting one route and one adapter.
v1 has no currency field, so it returns 404 for non-USD orders rather than show 1250 JPY as dollars.
v1 is removed after its Sunset date once request logs show no v1 callers, then answers 410 Gone.

## Still rough

- In-memory data; no database or auth.
- Deprecation and Sunset dates are examples.
- No per-client v1 usage metrics yet; removal depends on them.
