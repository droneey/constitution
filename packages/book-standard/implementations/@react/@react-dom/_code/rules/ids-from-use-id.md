---
level: must
fact-type: value-built-by-code
about:
  role: value
  concept: identifier
with: []
tightens: null
---

Every **component** renders the same on the server and the client. Every **identifier** by which one **element** refers to another, through `htmlFor` or an `aria-` attribute, comes from `useId`, and every browser global the **component** renders from is read in a **React effect** or through `useSyncExternalStore` with a `getServerSnapshot`.

## Why

A typed id collides, a random one differs between server and client, and a global read during render breaks server rendering — React hydration.

## Examples

```tsx title="Avoid"
export const CouponField = (): ReactElement => (
  <>
    <label htmlFor="coupon-code">{t`Coupon code`}</label>
    <input id="coupon-code" name="couponCode" />
  </>
);
```

```tsx title="Prefer"
export const CouponField = (): ReactElement => {
  const couponId = useId();

  return (
    <>
      <label htmlFor={couponId}>{t`Coupon code`}</label>
      <input id={couponId} name="couponCode" />
    </>
  );
};
```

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
