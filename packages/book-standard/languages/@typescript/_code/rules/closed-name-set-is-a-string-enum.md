---
level: should
fact-type: set-has-member
about:
  role: set
  concept: closed-set
with: []
tightens: null
---

In a **typed file**, every **closed set** of named **values** the **program** owns is a **string** `enum`. It is never a union of **string** **literals**, nor an `as const` **array** or object whose **type** names the **set**. Exempt: an **enum subset**.

## Why

A union of literals names no member, so each use repeats the literal and a rename misses some, and an `as const` object needs a second declaration for its type; a string `enum` is TypeScript's one declaration that names each member and holds its value at run time.

## Examples

```ts title="Avoid"
// src/features/orders/domain/order/value-objects/order-status.value-object.ts
export type OrderStatus = 'placed' | 'paid' | 'shipped' | 'cancelled';
```

```ts title="Prefer"
// src/features/orders/domain/order/value-objects/order-status.value-object.ts
export enum OrderStatus {
  Placed = 'placed',
  Paid = 'paid',
  Shipped = 'shipped',
  Cancelled = 'cancelled',
}
```
