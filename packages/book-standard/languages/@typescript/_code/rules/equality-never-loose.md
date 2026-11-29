---
level: must
fact-type: code-compares-value
about: {role: comparer, concept: code}
with: []
tightens: null
---

No **code** compares loosely: no `==` or `!=` is written, against `null` too.

## Why

Loose equality converts its operands by rules few remember, and hides a second absent value behind the first.

## Examples

```ts title="Avoid"
export const Order = {
  containsCoupon: (order: Order): boolean => order.couponCode != null,
};
```

```ts title="Prefer"
export const Order = {
  containsCoupon: (order: Order): boolean => order.couponCode !== undefined,
};
```
