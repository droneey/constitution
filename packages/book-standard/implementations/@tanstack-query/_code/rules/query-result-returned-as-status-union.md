---
level: must
fact-type: function-returns-value
about: {role: function, concept: query}
with: []
tightens: null
---

Every wrapper of a **query** or a mutation returns Query's own result, a union keyed by its `status`. Exempt: a wrapper that suspends the **read** with `useSuspenseQuery`, which leaves its waiting and failed states to the boundary above it.

## Why

A result spread into flags lets a consumer meet combinations no state has and mistake "not loaded" for "empty" — make illegal states unrepresentable.

It builds on `data-call-returns-a-union-of-its-states`.

## Examples

```ts title="Avoid"
export const useOrder = (orderId: OrderId): { order?: Order; isLoading: boolean } => {
  const { getOrder } = use(UseCasesContext);
  const { data, isPending } = useQuery(buildOrderQueryOptions(getOrder, orderId));

  return { order: data, isLoading: isPending };
};
```

```ts title="Prefer"
export const useOrder = (orderId: OrderId): UseQueryResult<Order> => {
  const { getOrder } = use(UseCasesContext);

  return useQuery(buildOrderQueryOptions(getOrder, orderId));
};
```
