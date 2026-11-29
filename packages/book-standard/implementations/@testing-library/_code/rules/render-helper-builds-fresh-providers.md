---
level: must
fact-type: value-built-by-code
about: {role: builder, concept: render-helper}
with: []
tightens: null
---

The **render helper** mounts fresh providers for each **case**.

## Why

Providers shared between cases carry one case's state into the next, so a case passes or fails by the order they run in.

It builds on `case-independent-of-order`.

## Examples

```tsx title="Avoid"
// __tests__/cart.fixtures.tsx
const queryClient = new QueryClient();

export const renderScreen = (ui: ReactElement): RenderResult =>
  render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>);
```

```tsx title="Prefer"
// __tests__/cart.fixtures.tsx
export const renderScreen = (ui: ReactElement): RenderResult => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

  return render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>);
};
```
