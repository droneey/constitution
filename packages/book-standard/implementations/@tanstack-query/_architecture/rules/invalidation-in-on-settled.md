---
level: must
fact-type: occurrence-changes-runtime-entity
about: {role: occurrence, concept: write}
with: []
tightens: null
---

Every **write** invalidates its keys in `onSettled`.

## Why

`onSettled` runs after success and failure alike, so the cache is refreshed even after a write that failed on the client but landed on the server.

It builds on `write-invalidates-what-it-changed`.

## Examples

```ts title="Avoid"
return useMutation({
  mutationFn: (input: CancelOrderInput) => cancelOrder(input),
  onSuccess: (_result, input) =>
    queryClient.invalidateQueries({ queryKey: orderKeys.buildDetail(input.orderId) }),
});
```

```ts title="Prefer"
return useMutation({
  mutationFn: (input: CancelOrderInput) => cancelOrder(input),
  onSettled: (_result, _error, input) =>
    queryClient.invalidateQueries({ queryKey: orderKeys.buildDetail(input.orderId) }),
});
```
