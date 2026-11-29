---
level: must
fact-type: artefact-copies-artefact
about: {role: original, concept: read}
with: []
tightens: null
---

Each **read** is declared once, as `queryOptions` that take its **use case** as input, beside its **key factory**. Every caller of the **read** uses them, and a `queryFn` is written only inside them.

## Why

A read declared twice runs with different options in the hook and in the loader, and a `queryFn` written elsewhere is such a second declaration — a single source of truth.

## Examples

```ts title="Avoid"
// show-order.hooks.ts
export const useOrder = (orderId: OrderId): UseQueryResult<Order> => {
  const { getOrder } = use(UseCasesContext);

  return useQuery({
    queryKey: orderKeys.buildDetail(orderId),
    queryFn: ({ signal }) => getOrder({ orderId }, { signal }),
  });
};
```

```ts title="Prefer"
// shared/cache.ts
export const buildOrderQueryOptions = (getOrder: GetOrder, orderId: OrderId) =>
  queryOptions({
    queryKey: orderKeys.buildDetail(orderId),
    queryFn: ({ signal }) => getOrder({ orderId }, { signal }),
  });

// queries/show-order.hooks.ts
export const useOrder = (orderId: OrderId): UseQueryResult<Order> => {
  const { getOrder } = use(UseCasesContext);

  return useQuery(buildOrderQueryOptions(getOrder, orderId));
};
```
