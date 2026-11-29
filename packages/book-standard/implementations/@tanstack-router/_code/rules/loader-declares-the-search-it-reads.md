---
level: must
fact-type: code-declares-declaration
about: {role: code, concept: loader}
with: []
tightens: null
---

Every **loader** that reads search params declares them in `loaderDeps`.

## Why

A loader that reads search params it does not declare keeps the data of the old ones when they change, and its cache entry serves one set's data for another.

## Examples

```ts title="Avoid"
export const Route = createFileRoute('/orders/')({
  validateSearch: parseOrdersSearch,
  loader: ({ context, location }) =>
    context.queryClient.ensureQueryData(
      buildOrdersQueryOptions(context.useCases.listOrders, parseOrdersSearch(location.search)),
    ),
});
```

```ts title="Prefer"
export const Route = createFileRoute('/orders/')({
  validateSearch: parseOrdersSearch,
  loaderDeps: ({ search: { page, status } }) => ({ page, status }),
  loader: ({ context, deps }) =>
    context.queryClient.ensureQueryData(buildOrdersQueryOptions(context.useCases.listOrders, deps)),
});
```
