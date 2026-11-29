---
level: should
fact-type: name-conveys-meaning
about: {role: name, concept: type-name}
with: []
tightens: null
---

Every **type name**, an **enumeration**'s included, is singular. Exempt: the **name** of a **type** whose **value** is a **collection**.

## Why

A type holds one value at a time, and a plural type's name reads as a list where it holds one value.

## Examples

```pseudo title="Avoid"
type OrderStatuses =
  Draft | Paid | Shipped
```

```pseudo title="Prefer"
type OrderStatus =
  Draft | Paid | Shipped
```
