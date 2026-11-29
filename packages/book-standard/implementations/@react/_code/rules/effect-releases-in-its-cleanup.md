---
level: must
fact-type: code-releases-resource
about: {role: resource, concept: resource}
with: []
tightens: resource-outliving-its-block-released-by-its-owner
---

Every **resource** a **React effect** holds, its subscriptions, listeners, sockets and timers, is released by the effect's cleanup.

## Why

An effect that does not clean up leaks what it holds each time it runs again or its component unmounts.

## Examples

```ts title="Avoid"
export const useCartSync = (cartSocket: CartSocket, onCart: (cart: Cart) => void): void => {
  useEffect(() => {
    cartSocket.addEventListener('message', onCart);
  }, [cartSocket, onCart]);
};
```

```ts title="Prefer"
export const useCartSync = (cartSocket: CartSocket, onCart: (cart: Cart) => void): void => {
  useEffect(() => {
    cartSocket.addEventListener('message', onCart);

    return () => cartSocket.removeEventListener('message', onCart);
  }, [cartSocket, onCart]);
};
```
