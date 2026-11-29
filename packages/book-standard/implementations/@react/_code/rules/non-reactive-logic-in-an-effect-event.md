---
level: must
fact-type: code-calls-code
about: {role: callee, concept: function}
with: []
tightens: null
---

Every **function** a **React effect** calls that changes between **renders** without being a reason to re-run the effect is wrapped in `useEffectEvent`.

## Why

A function listed among an effect's dependencies re-runs it each time the function changes, and one left out of them reads the values of the render that started the effect.

## Examples

```ts title="Avoid"
export const useOrderUpdates = ({ orderFeed, orderId, onUpdate }: OrderUpdatesOptions): void => {
  useEffect(() => {
    const subscription = orderFeed.subscribe(orderId, onUpdate);

    return () => subscription.close();
  }, [orderFeed, orderId, onUpdate]);
};
```

```ts title="Prefer"
export const useOrderUpdates = ({ orderFeed, orderId, onUpdate }: OrderUpdatesOptions): void => {
  const onOrder = useEffectEvent(onUpdate);

  useEffect(() => {
    const subscription = orderFeed.subscribe(orderId, onOrder);

    return () => subscription.close();
  }, [orderFeed, orderId]);
};
```
