---
level: must
fact-type: occurrence-causes-occurrence
about: {role: cause, concept: write}
with: []
tightens: null
---

Every optimistic **write** that predicts into the cache cancels the key's **reads** in flight by `cancelQueries` in `onMutate`, before writing its prediction.

## Why

A read already in flight lands after the prediction and writes the server's older data over it, so the change the user made vanishes from the screen.

It builds on `in-flight-read-never-overwrites-a-pending-change`.

## Examples

```ts title="Avoid"
onMutate: (input) => {
  const previous = queryClient.getQueryData(cartKeys.buildDetail(input.cartId));

  queryClient.setQueryData(cartKeys.buildDetail(input.cartId), (cart) =>
    cart && renameLocally(cart, input.name),
  );

  return { previous };
},
```

```ts title="Prefer"
onMutate: async (input) => {
  await queryClient.cancelQueries({ queryKey: cartKeys.buildDetail(input.cartId) });

  const previous = queryClient.getQueryData(cartKeys.buildDetail(input.cartId));

  queryClient.setQueryData(cartKeys.buildDetail(input.cartId), (cart) =>
    cart && renameLocally(cart, input.name),
  );

  return { previous };
},
```
