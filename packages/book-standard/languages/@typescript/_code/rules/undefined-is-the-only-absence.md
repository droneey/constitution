---
level: must
fact-type: value-written-in-format
about:
  role: value
  concept: absence
with: []
tightens: absence-spelled-by-one-value
---

Every **absence** is spelled `undefined`, never `null`. An optional field's **absence** is written by leaving the field out of its object, never by setting it to `undefined`. Exempt: from the first sentence, a `null` that an **outside format** or an API the **code** calls uses, such as `Object.create(null)` or a **signature** a **library** imposes, and its comparison there.

## Why

One spelling of absence means one check everywhere, and a second spelling slips past the check written for the first, as `in`, `Object.keys` and a spread all see a field set to `undefined` as present, and a spread of it erases the value it lands on.

## Examples

```ts title="Avoid"
export type Customer = {
  readonly id: CustomerId;
  readonly phone: PhoneNumber | null;
};
```

```ts title="Prefer"
export type Customer = {
  readonly id: CustomerId;
  readonly phone?: PhoneNumber;
};
```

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
