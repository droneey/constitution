---
level: should
fact-type: function-changes-runtime-entity
about: {role: changed, concept: state}
with: []
tightens: null
---

All asynchronous **state** of a **user** **interface** goes through React's actions: the **state** of **work** in flight, an optimistic **value** and a transition through `useActionState`, `useOptimistic` and `useTransition`. Exempt: **state** an **external store** holds or tracks, such as a cache of server data.

## Why

The state of work in flight kept by hand is unknown to React, which then cannot keep the interface responsive while it waits, and a flag set by hand drifts from the work it tracks.

## Examples

```tsx title="Avoid"
const [isPending, setIsPending] = useState(false);

const onSubmit = async (formData: FormData): Promise<void> => {
  setIsPending(true);
  await placeOrder(parsePlaceOrderForm(formData));
  setIsPending(false);
};
```

```tsx title="Prefer"
const [isPending, startTransition] = useTransition();

const onSubmit = (formData: FormData): void => {
  startTransition(async () => {
    await placeOrder(parsePlaceOrderForm(formData));
  });
};
```
