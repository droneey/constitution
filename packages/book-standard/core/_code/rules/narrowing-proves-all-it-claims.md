---
level: must
fact-type: code-lies-in-code
about:
  role: whole
  concept: code
with: []
tightens: null
---

All **code** claims only the **types** and presences a check proved:
no **cast** stands in for a check,
and a narrowing that claims a **type** checks every property of it,
as running the **type**'s whole **schema** does.
Where the **language** ties a claim to its check,
by a **type** **predicate** or an assertion **function**, no **cast** is written at all.
Exempt: a **cast** that only narrows a **literal** to the value it spells.

## Why

Code after a claim trusts every property it claims,
so an unproven claim is a lie the type checker repeats,
and the value breaks code far from the claim.

## Examples

```pseudo title="Avoid"
function checkIsOrder(value: Unknown): value is Order
  return "id" in value

if checkIsOrder(body) then shipOrder(body)
```

```pseudo title="Prefer"
function checkIsOrder(value: Unknown): value is Order
  return orderSchema.check(value)

if checkIsOrder(body) then shipOrder(body)
```
