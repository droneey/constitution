---
level: must
fact-type: artefact-reached-through-artefact
about: {role: reacher, concept: component}
with: []
tightens: null
---

Every browser global a **component** renders from is read in a **React hook**'s **React effect** or through `useSyncExternalStore` with a `getServerSnapshot`.

## Why

Read during render, a global breaks server rendering and tears between renders, while an effect reads it once the component is in the tab and an external store with a server snapshot gives the server a value of its own.

It builds on `browser-global-never-read-while-rendering`.

## Examples

```tsx title="Avoid"
export const CheckoutLayout = ({ children }: CheckoutLayoutProps): ReactElement =>
  window.innerWidth < 640 ? (
    <StackedLayout>{children}</StackedLayout>
  ) : (
    <SplitLayout>{children}</SplitLayout>
  );
```

```tsx title="Prefer"
const narrowQuery = '(max-width: 639px)';

const subscribe = (onChange: () => void): (() => void) => {
  const query = window.matchMedia(narrowQuery);

  query.addEventListener('change', onChange);

  return () => query.removeEventListener('change', onChange);
};

export const useIsNarrow = (): boolean =>
  useSyncExternalStore(subscribe, () => window.matchMedia(narrowQuery).matches, () => false);
```
