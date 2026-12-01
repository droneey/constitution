---
level: must
fact-type: code-reaches-outside-system
about:
  role: code
  concept: react-effect
with: []
tightens: null
---

Every **React effect** only synchronises with a system outside React and never answers an **event**. It aborts each **call** it starts in its cleanup. A **function** it calls that is no reason to re-run it is wrapped in `useEffectEvent`. An **external store** is read through `useSyncExternalStore`, never copied by an effect. Asynchronous **state** of the **interface** goes through `useActionState`, `useOptimistic` and `useTransition`. A part of a **screen** the **user** switches away from and back to is hidden by `<Activity mode="hidden">`. Exempt: from the fifth sentence, **state** an **external store** holds; from the sixth, a part a change of size hides.

## Why

An effect that answers an event repeats its response, a late response overwrites a newer one, a store copied by an effect tears, and state kept by hand or lost on unmount drifts from what React shows — React's "You Might Not Need an Effect".

## Examples

```tsx title="Avoid"
const [isSubmitted, setIsSubmitted] = useState(false);

useEffect(() => {
  if (isSubmitted) {
    showToast(t`Order placed`);
  }
}, [isSubmitted]);

const onSubmit = (): void => setIsSubmitted(true);
```

```tsx title="Prefer"
const onSubmit = (): void => {
  showToast(t`Order placed`);
};
```

```ts title="Avoid"
export const useOrderUpdates = ({ orderFeed, orderId, onUpdate }: OrderUpdatesOptions): void => {
  useEffect(() => {
    void orderFeed.fetchLatest(orderId).then(onUpdate);
  }, [orderFeed, orderId, onUpdate]);
};
```

```ts title="Prefer"
export const useOrderUpdates = ({ orderFeed, orderId, onUpdate }: OrderUpdatesOptions): void => {
  const onOrder = useEffectEvent(onUpdate);

  useEffect(() => {
    const controller = new AbortController();
    void orderFeed.fetchLatest(orderId, { signal: controller.signal }).then(onOrder, ignoreAbort);

    return () => controller.abort();
  }, [orderFeed, orderId]);
};
```
