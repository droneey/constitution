---
level: must
fact-type: value-written-in-format
about: {role: value, concept: absence}
with: []
tightens: absence-spelled-by-one-value
---

Every **absence** of an optional field is written by leaving the field out of its object, never by setting it to `undefined`.

## Why

`in`, `Object.keys` and a spread all see a field set to `undefined` as present, and a spread of it erases the value it lands on.

## Examples

```ts title="Avoid"
const convertToPlaceOrderInput = (form: CheckoutForm): PlaceOrderInput => ({
  cartId: CartId.create(form.cartId),
  couponCode: form.couponCode === '' ? undefined : CouponCode.create(form.couponCode),
});
```

```ts title="Prefer"
const convertToPlaceOrderInput = (form: CheckoutForm): PlaceOrderInput => ({
  cartId: CartId.create(form.cartId),
  ...(form.couponCode === '' ? {} : { couponCode: CouponCode.create(form.couponCode) }),
});
```
