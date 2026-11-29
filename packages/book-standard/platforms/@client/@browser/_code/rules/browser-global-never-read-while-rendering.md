---
level: must
fact-type: code-uses-value
about: {role: code, concept: code}
with: []
tightens: null
---

No **code** that can render outside the **tab**, on a server or in a prerender at build, reads a browser global while it renders, and such **code** reads the globals only once it runs in the **tab**.

## Why

Outside the tab the global does not exist, so the render fails there or produces markup that differs from the tab's.

## Examples

```tsx title="Avoid"
// src/features/cart/presentation/components/cart-badge/cart-badge.tsx
export const CartBadge = ({ count }: CartBadgeProps): ReactElement => {
  const compact = window.innerWidth < 640; // no window on the server

  return <Badge count={count} compact={compact} />;
};
```

```tsx title="Prefer"
// src/features/cart/presentation/components/cart-badge/cart-badge.tsx
export const CartBadge = ({ count }: CartBadgeProps): ReactElement => (
  <Badge count={count} compact={useCompactViewport()} />
);
```

```ts title="Prefer"
// src/features/cart/presentation/components/cart-badge/cart-badge.hooks.ts
const COMPACT_QUERY = "(max-width: 639px)";

const subscribe = (onChange: () => void): (() => void) => {
  const query = window.matchMedia(COMPACT_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

export const useCompactViewport = (): boolean =>
  useSyncExternalStore(subscribe, () => window.matchMedia(COMPACT_QUERY).matches, () => false);
```
