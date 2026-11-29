---
level: should
fact-type: value-held-in-runtime-entity
about: {role: value, concept: trace-id}
with: []
tightens: null
---

Every record takes the **trace id** from the instance's `mixin`. It returns the id from an `AsyncLocalStorage`, and the middleware of each **request** or task enters the id into that storage with its `run` before the **work** goes on.

## Why

A trace id passed down by hand is missing from every record written where nobody passed it, while `mixin` runs for every record of the instance and its children, pino-http's included, so a record written after any await carries the id.

It builds on `log-record-carries-the-trace-id`.

## Examples

```ts title="Avoid"
export const placeOrderRoute = async (request: Request, traceId: TraceId): Promise<Response> => {
  logger.info({ traceId, cartId: request.body.cartId }, 'placing order');

  return placeOrder(parsePlaceOrderInput(request.body), traceId);
};
```

```ts title="Prefer"
// src/libs/tracing/trace-id.ts
const traceStore = new AsyncLocalStorage<TraceId>();

export const mixInTraceId = (): { traceId: TraceId | undefined } => ({
  traceId: traceStore.getStore(),
});

export const traceMiddleware = (request: IncomingMessage, next: () => void): void => {
  traceStore.run(readTraceId(request.headers), next);
};
```
