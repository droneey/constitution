---
level: must
fact-type: parse-reads-shape
about: {role: shape, concept: schema}
with: []
tightens: null
---

Every **route**'s search and **path** parameters are parsed by a **schema**. The search is parsed in the **route**'s `validateSearch`, and the **path** in its `params.parse`.

## Why

The URL is input anyone can type, so an unparsed parameter reaches the screen as whatever was typed — parse, don't validate.

It builds on `address-parsed-as-untrusted-input`.

## Examples

```tsx title="Avoid"
// src/root/routes/orders/$orderId.tsx
export const Route = createFileRoute('/orders/$orderId')({
  loader: ({ params, context }) =>
    context.queryClient.ensureQueryData(
      buildOrderQueryOptions(context.useCases.getOrder, params.orderId as OrderId),
    ),
});
```

```tsx title="Prefer"
// src/root/routes/orders/$orderId.tsx
export const Route = createFileRoute('/orders/$orderId')({
  params: { parse: (params) => orderParamsSchema.parse(params) },
  loader: ({ params, context }) =>
    context.queryClient.ensureQueryData(
      buildOrderQueryOptions(context.useCases.getOrder, params.orderId),
    ),
});
```
