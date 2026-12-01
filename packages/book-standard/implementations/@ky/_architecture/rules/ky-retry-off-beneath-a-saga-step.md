---
level: must
fact-type: code-retries-occurrence
about:
  role: retried
  concept: call
with: []
tightens: null
---

Every ky **call** made for a **saga's step** or **compensation** sets `retry: 0`.

## Why

Ky retries a failed call twice by default, so a call beneath a saga's step repeats under the saga's own retries and its attempts escape the saga's limit.

## Examples

```ts title="Avoid"
export const createStockApi = (http: KyInstance): StockApiPort => ({
  reserve: async (orderId, lines, context) =>
    http.post('reservations', { json: { orderId, lines }, signal: context.signal }).json(reservationSchema), // a step of the order saga
});
```

```ts title="Prefer"
export const createStockApi = (http: KyInstance): StockApiPort => ({
  reserve: async (orderId, lines, context) =>
    http
      // Why: the order saga retries this step itself, within its own limit
      .post('reservations', { json: { orderId, lines }, retry: 0, signal: context.signal })
      .json(reservationSchema),
});
```
