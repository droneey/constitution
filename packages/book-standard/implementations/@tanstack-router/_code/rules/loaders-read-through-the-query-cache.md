---
level: must
fact-type: artefact-reached-through-artefact
about: {role: reacher, concept: loader}
with: [tanstack-query]
tightens: null
---

Every **loader** and guard reads through the **remote-data cache**, and the **router**'s own copy never answers a **read**. They read the **read**'s `queryOptions` through the **query client**; `defaultPreloadStaleTime: 0` makes the **router**'s copy stale at once, and `defaultStaleTime` stays at its default, 0.

## Why

A second cache in the router keeps its own copy of the server's data, so a screen shows a stale copy after the query cache was refreshed.

It builds on `remote-data-lives-only-in-its-cache`.

## Examples

```tsx title="Avoid"
export const Route = createFileRoute('/orders/$orderId')({
  params: { parse: parseOrderParams },
  loader: ({ params, context, abortController }) =>
    context.useCases.getOrder({ orderId: params.orderId }, { signal: abortController.signal }),
});
```

```tsx title="Prefer"
export const Route = createFileRoute('/orders/$orderId')({
  params: { parse: parseOrderParams },
  loader: ({ params, context }) =>
    context.queryClient.ensureQueryData(
      buildOrderQueryOptions(context.useCases.getOrder, params.orderId),
    ),
});
```
