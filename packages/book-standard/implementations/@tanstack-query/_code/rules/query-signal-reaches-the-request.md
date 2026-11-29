---
level: should
fact-type: call-carries-value
about: {role: call, concept: call}
with: []
tightens: null
---

Every `queryFn` passes Query's abort signal into its **call** of the **operation**, down to the **request**. A **screen** that is left so cancels its **read**.

## Why

A read nobody waits for any more still costs the network and the server, and its answer reaches nobody.

It builds on `outside-call-can-be-cancelled`.

## Examples

```ts title="Avoid"
export const buildOrderQueryOptions = (getOrder: GetOrder, orderId: OrderId) =>
  queryOptions({
    queryKey: orderKeys.buildDetail(orderId),
    queryFn: () => getOrder({ orderId }),
  });
```

```ts title="Prefer"
export const buildOrderQueryOptions = (getOrder: GetOrder, orderId: OrderId) =>
  queryOptions({
    queryKey: orderKeys.buildDetail(orderId),
    queryFn: ({ signal }) => getOrder({ orderId }, { signal }),
  });
```
