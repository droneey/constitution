---
level: must
fact-type: value-written-in-artefact
about: {role: artefact, concept: code}
with: []
tightens: null
---

All **code** writes `null` only where React's API uses it: as what a **component** renders when it renders nothing, from a **component** typed `ReactElement | null` or from a **branch** of what it renders, and in a ref object, `useRef<T>(null)` or `RefObject<T | null>`. Exempt: a `null` an **outside format** or another API the **code** calls uses.

## Why

React's own absence of output is `null`, and a component returning `undefined` reads as a forgotten return.

## Examples

```ts title="Avoid"
type CheckoutState = {
  coupon: Coupon | null;
  selectedAddressId: AddressId | null;
};
```

```ts title="Prefer"
type CheckoutState = {
  coupon?: Coupon;
  selectedAddressId?: AddressId;
};
```
