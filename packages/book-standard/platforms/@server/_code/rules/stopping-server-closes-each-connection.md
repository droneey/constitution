---
level: must
fact-type: code-performs-effect
about: {role: code, concept: server}
with: [http]
tightens: null
---

Once its stop begins, every **server** closes each **connection** it keeps open after the **answer** in flight on it is sent. It closes an HTTP/1.1 **connection** by `Connection: close` and an HTTP/2 one by `GOAWAY`, and ends a **WebSocket** or an **event** stream by its protocol's close, so its caller reconnects to another **instance**.

## Why

A caller on a kept connection sends its next request to an instance that is leaving, and a long-lived connection held to the end is cut by the kill with no word to reconnect.

## Examples

```ts title="Avoid"
// src/features/orders/presentation/bindings/queries/order-events.ts
export const serveOrderEvents = (followOrder: FollowOrder): Handler => (c) =>
  streamSSE(c, async (stream) => {
    for await (const event of followOrder(c.req.param("orderId"))) {   // held open until the kill cuts it
      await stream.writeSSE({ event: event.name, data: JSON.stringify(event) });
    }
  });
```

```ts title="Prefer"
// src/features/orders/presentation/bindings/queries/order-events.ts
export const serveOrderEvents = (followOrder: FollowOrder, stopping: AbortSignal): Handler => (c) =>
  streamSSE(c, async (stream) => {
    for await (const event of followOrder(c.req.param("orderId"), { signal: stopping })) {
      await stream.writeSSE({ event: event.name, data: JSON.stringify(event) });
    }
  });
```
