---
level: should
fact-type: code-declares-declaration
about: {role: code, concept: route}
with: [tanstack-query]
tightens: null
---

Every **route** whose **screen** suspends a **read**, by TanStack Query's `useSuspenseQuery`, declares its `pendingComponent`.

## Why

A suspended read whose route declares no component for its wait falls to a boundary above it, which blanks more than the screen.

## Examples

```tsx title="Avoid"
export const Route = createFileRoute('/orders/$orderId')({
  params: { parse: parseOrderParams },
  component: OrderRoute,
  errorComponent: OrderRouteFailure,
});
```

```tsx title="Prefer"
export const Route = createFileRoute('/orders/$orderId')({
  params: { parse: parseOrderParams },
  component: OrderRoute,
  pendingComponent: OrderScreenPending,
  errorComponent: OrderRouteFailure,
});
```
