---
level: should
fact-type: occurrence-precedes-occurrence
about: {role: later, concept: write}
with: []
tightens: null
---

Every **write**'s `onSettled` returns the **promise** of the invalidation it starts, so the **write** stays in flight until the fresh data lands.

## Why

A write that ends before its refresh shows the old data for a moment, as if it had failed, and an item rendered from the write's variables disappears until the refresh brings it back.

## Examples

```ts title="Avoid"
return useMutation({
  mutationFn: (input: CancelOrderInput) => cancelOrder(input),
  onSettled: (_result, _error, input) => {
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
