---
level: should
fact-type: value-has-type
about: {role: value, concept: value}
with: []
tightens: null
---

In a **typed file**, every **value**'s conformance to a **type** is checked with `satisfies`, never by a widening annotation. It keeps the **value**'s narrow **type**.

## Why

A widening annotation throws away the exact value the compiler knew, so later code narrows it again.

## Examples

```ts title="Avoid"
const statusLabelKey: Record<OrderStatus, string> = {
  [OrderStatus.Placed]: 'orders.status.placed',
  [OrderStatus.Paid]: 'orders.status.paid',
  [OrderStatus.Shipped]: 'orders.status.shipped',
  [OrderStatus.Cancelled]: 'orders.status.cancelled',
};
```

```ts title="Prefer"
const STATUS_LABEL_KEY = {
  [OrderStatus.Placed]: 'orders.status.placed',
  [OrderStatus.Paid]: 'orders.status.paid',
  [OrderStatus.Shipped]: 'orders.status.shipped',
  [OrderStatus.Cancelled]: 'orders.status.cancelled',
} as const satisfies Record<OrderStatus, string>;
```
