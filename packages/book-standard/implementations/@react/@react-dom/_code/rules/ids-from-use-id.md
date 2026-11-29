---
level: must
fact-type: value-built-by-code
about: {role: value, concept: identifier}
with: []
tightens: null
---

Every **identifier** written as an `id` comes from `useId`, never typed by hand or random. Exempt: the `id` of an **element** other than a labelled **control** that the **composition root** renders once and other **code** names, such as a skip **link**'s target or an SVG's shared `<defs>`, written as a **constant** under a **suppression** that says so.

## Why

A typed id collides when the component renders twice, and a random one differs between server and client.

It builds on `id-unique-in-its-document`.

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
