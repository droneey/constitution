---
level: must
fact-type: branch-covers-member
about:
  role: branch
  concept: branch
with: []
tightens: null
---

Every **branch** over a **closed set** names every **member**. While the **type** checker or a check the project runs proves the **branch** exhaustive, no default of it absorbs the rest. While neither proves it exhaustive, its default fails as a **defect**. Where the **language** proves no **branch** exhaustive by itself, the **branch** ends in a check that fails the type check on a **member** it does not name, and has no other default.

## Why

A branch that leaves a member to a default takes a new member silently into a case nobody chose for it. Where the checker proves the branch exhaustive, a default absorbs that member where without it the checker shows every place that must decide on it, and where nothing proves it, a default that fails as a defect is all that shows the new member, which a default that returns a value hides.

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
