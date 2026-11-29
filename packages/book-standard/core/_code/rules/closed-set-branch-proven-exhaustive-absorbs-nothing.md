---
level: must
fact-type: branch-covers-member
about: {role: branch, concept: branch}
with: []
tightens: null
---

While the **type** checker or a check the project runs proves a **branch** over a **closed set** exhaustive, no default of the **branch** absorbs the rest.

## Why

A default under a branch the checker proves exhaustive absorbs a member added later, where without it the checker shows every place that must decide on the new member.

## Examples

```pseudo title="Avoid"
function describeStatus(status: OrderStatus)
  when status
    is Draft then return "Draft"
    is Paid then return "Paid"
    is Shipped then return "Shipped"
    else return "Unknown"
```

```pseudo title="Prefer"
function describeStatus(status: OrderStatus)
  when status
    is Draft then return "Draft"
    is Paid then return "Paid"
    is Shipped then return "Shipped"
```
