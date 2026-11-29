---
level: must
fact-type: occurrence-changes-runtime-entity
about: {role: occurrence, concept: optimistic-write}
with: []
tightens: overlapping-writes-keep-each-others-results
---

Every **optimistic write** that predicts into the cache keeps its optimism in the mutation's lifecycle. `onMutate` takes the snapshot and writes the prediction, and `onError` restores the snapshot and reapplies the mutations still in flight on the key; no step of it runs inside `mutationFn`.

## Why

This is the order that survives concurrent writes: a rollback that skips the reapply loses another write's change, and a prediction written inside `mutationFn` is never rolled back.

## Examples

```ts title="Avoid"
return useMutation({
  mutationFn: async (input: RenameCartInput) => {
    const cartKey = cartKeys.buildDetail(input.cartId);
    const previous = queryClient.getQueryData(cartKey);

    queryClient.setQueryData(cartKey, (cart) => cart && renameLocally(cart, input.name));

    try {
      return await renameCart(input);
    } catch (error) {
      queryClient.setQueryData(cartKey, previous);
      throw error;
    }
  },
});
```

```ts title="Prefer"
return useMutation({
  mutationFn: (input: RenameCartInput) => renameCart(input),
  onMutate: async (input) => {
    const cartKey = cartKeys.buildDetail(input.cartId);

    await queryClient.cancelQueries({ queryKey: cartKey });

    const previous = queryClient.getQueryData(cartKey);

    queryClient.setQueryData(cartKey, (cart) => cart && renameLocally(cart, input.name));

    return { previous };
  },
  onError: (_error, input, context) => {
    queryClient.setQueryData(
      cartKeys.buildDetail(input.cartId),
      reapplyPendingRenames(queryClient, context?.previous),
    );
  },
  onSettled: (_result, _error, input) =>
    queryClient.invalidateQueries({ queryKey: cartKeys.buildDetail(input.cartId) }),
});
```
