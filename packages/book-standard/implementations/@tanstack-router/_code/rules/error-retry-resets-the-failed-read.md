---
level: must
fact-type: code-offers-code
about: {role: offerer, concept: route}
with: [tanstack-query]
tightens: null
---

Every **route** hands its **error** **component** a **retry** that resets the failed **reads** in the **query client** and invalidates the **router**. It never hands one that only renders again.

## Why

Rendering again replays the cached failure, so the user's retry shows the same error; only a reset read is fetched again.

## Examples

```tsx title="Avoid"
const OrderRouteFailure = ({ error, reset }: ErrorComponentProps): ReactElement => (
  <OrderScreenFailure error={error} onRetry={reset} />
);
```

```tsx title="Prefer"
const OrderRouteFailure = ({ error }: ErrorComponentProps): ReactElement => {
  const router = useRouter();
  const queryErrorResetBoundary = useQueryErrorResetBoundary();
  const onRetry = (): void => {
    queryErrorResetBoundary.reset();
    void router.invalidate();
  };

  return <OrderScreenFailure error={error} onRetry={onRetry} />;
};
```
