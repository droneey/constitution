---
level: must
fact-type: artefact-copies-artefact
about: {role: original, concept: type}
with: []
tightens: null
---

The cache's **error** **type** is registered once, as `defaultError` of Query's `Register` **TypeScript interface**. No **read** declares an **error** **type** of its own.

## Why

An error type declared at each read drifts from what the cache's one failure handler receives, so a consumer branches on a type its error never has.

## Examples

```ts title="Avoid"
export const useOrder = (orderId: OrderId): UseQueryResult<Order, OrderNotFoundError | NetworkError> => {
  const { getOrder } = use(UseCasesContext);

  return useQuery<Order, OrderNotFoundError | NetworkError>(buildOrderQueryOptions(getOrder, orderId));
};
```

```ts title="Prefer"
// src/root/query-client.ts
declare module '@tanstack/react-query' {
  interface Register {
    defaultError: AppError;
  }
}
```
