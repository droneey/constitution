---
level: must
fact-type: set-has-member
about:
  role: set
  concept: closed-set
with: []
tightens: null
---

Every **closed set** of the **program**'s own named **values** is declared as one **enumeration**
that writes every **member**, never as loose **constants**.
Every union told apart by a tag is told apart by a **member** of an **enumeration**,
never by **boolean** flags.
Exempt: a **set** of another party's codes, its tags among them.

## Why

A closed set spelled as loose constants gives the type checker no set to check a branch against,
so a member added later is missed by every branch that should handle it;
boolean flags in place of a tag admit combinations no kind has and name no kind a branch can check.

## Examples

```pseudo title="Avoid"
if order.status is "shipped" then
  ...

if order.status is "shiped" then
  ...
```

```pseudo title="Prefer"
enum OrderStatus
  Draft = "draft"
  Paid = "paid"
  Shipped = "shipped"

if order.status is OrderStatus.Shipped then
  ...
```
