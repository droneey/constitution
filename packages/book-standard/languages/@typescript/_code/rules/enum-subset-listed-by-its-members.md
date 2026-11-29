---
level: must
fact-type: set-has-member
about: {role: set, concept: enum-subset}
with: []
tightens: null
---

In a **typed file**, every **enum subset** the **program** lists is an `as const` **array** of the **enum**'s **members**. A subset it only types is a union of the **members**.

## Why

A subset written in other literals, or as an array the compiler widens, loses the members' names and types, so a member renamed in the enum is missed in the subset.

## Examples

```ts title="Avoid"
export const CANCELLABLE_STATUSES = ['placed', 'paid'];
```

```ts title="Prefer"
export const CANCELLABLE_STATUSES = [OrderStatus.Placed, OrderStatus.Paid] as const;
```
