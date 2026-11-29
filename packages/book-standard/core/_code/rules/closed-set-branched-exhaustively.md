---
level: must
fact-type: branch-covers-member
about: {role: branch, concept: branch}
with: []
tightens: null
---

Every **branch** over a **closed set** names every **member**.

## Why

A branch that leaves a member to a default takes a new member silently into a case nobody chose for it, and no check shows the places that decide on it.

## Examples

```pseudo title="Avoid"
function describeStatus(status: OrderStatus)
  when status
    is Draft then return "Draft"
    is Paid then return "Paid"
    else return "Shipped"
# a new Cancelled reads "Shipped"
```

```pseudo title="Prefer"
function describeStatus(status: OrderStatus)
  when status
    is Draft then return "Draft"
    is Paid then return "Paid"
    is Shipped then return "Shipped"
```
