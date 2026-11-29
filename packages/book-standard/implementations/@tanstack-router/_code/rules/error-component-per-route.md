---
level: must
fact-type: failure-handled-by-code
about: {role: code, concept: route}
with: []
tightens: null
---

Each **route** that renders a **screen** declares its **error** **component**.

## Why

A route's error component is the boundary of its screen, so a failed loader costs its route, with its own message, not the whole program.

It builds on `failure-contained-to-its-screen`.

## Examples

```tsx title="Avoid"
export const Route = createFileRoute('/orders/$orderId')({
  params: { parse: parseOrderParams },
  component: OrderRoute,
});
```

```tsx title="Prefer"
export const Route = createFileRoute('/orders/$orderId')({
  params: { parse: parseOrderParams },
  component: OrderRoute,
  errorComponent: OrderRouteFailure,
});
```
