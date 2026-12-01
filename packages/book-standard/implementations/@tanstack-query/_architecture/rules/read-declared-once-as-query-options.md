---
level: must
fact-type: artefact-copies-artefact
about:
  role: original
  concept: read
with: []
tightens: null
---

Every **read** is declared once, as `queryOptions` that take its **use case**, beside its **key factory**. A `queryFn` is written only there. Every **write** invalidates its keys in `onSettled` and returns that invalidation's promise. The cache's **error** **type** is registered once, as `defaultError` of Query's `Register`.

## Why

A read declared twice runs with two sets of options, a refresh missed after a failed-but-landed write shows stale data, and an error type per read drifts from what the cache receives — TanStack Query.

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

```ts title="Avoid"
return useMutation({
  mutationFn: (input: CancelOrderInput) => cancelOrder(input),
  onSuccess: (_result, input) => {
    void queryClient.invalidateQueries({ queryKey: orderKeys.buildDetail(input.orderId) });
  },
});
```

```ts title="Prefer"
return useMutation({
  mutationFn: (input: CancelOrderInput) => cancelOrder(input),
  onSettled: (_result, _error, input) =>
    queryClient.invalidateQueries({ queryKey: orderKeys.buildDetail(input.orderId) }),
});
```
