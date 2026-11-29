---
level: must
fact-type: code-lies-in-code
about: {role: part, concept: screen}
with: []
tightens: null
---

Every **screen** renders inside an **error boundary** of its own, never only inside one at the **React root**.

## Why

React unmounts the whole tree below the boundary that catches, so with one boundary at the root a render error in one screen takes the whole program down.

It builds on `failure-contained-to-its-screen`.

## Examples

```tsx title="Avoid"
export const App = (): ReactElement => (
  <ErrorBoundary fallback={<FailurePanel />}>
    <CartScreen />
    <CheckoutScreen />
  </ErrorBoundary>
);
```

```tsx title="Prefer"
export const App = (): ReactElement => (
  <ErrorBoundary fallback={<FailurePanel />}>
    <ErrorBoundary fallback={<ScreenFailure />}>
      <CartScreen />
    </ErrorBoundary>
    <ErrorBoundary fallback={<ScreenFailure />}>
      <CheckoutScreen />
    </ErrorBoundary>
  </ErrorBoundary>
);
```
