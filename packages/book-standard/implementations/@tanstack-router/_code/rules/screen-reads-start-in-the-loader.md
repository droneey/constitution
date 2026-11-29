---
level: should
fact-type: code-calls-code
about: {role: callee, concept: read}
with: []
tightens: null
---

Every **read** a **screen** needs on arrival starts in its **route**'s **loader**, before the **screen** renders. These **reads** start together, never one after another as its **components** mount.

## Why

Reads started in components wait for each other, mount after mount, so the screen paints late and fills in by steps; reads in a loader run in parallel and before the first paint.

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
  loader: ({ params, context: { queryClient, useCases } }) =>
    Promise.all([
      queryClient.ensureQueryData(buildOrderQueryOptions(useCases.getOrder, params.orderId)),
      queryClient.ensureQueryData(buildShipmentQueryOptions(useCases.getShipment, params.orderId)),
    ]),
  component: OrderRoute,
});
```
