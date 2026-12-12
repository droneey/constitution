---
level: should
fact-type: value-compared-by-value
about:
  role: value
  concept: entity
with: []
tightens: null
---

Every **entity** is told apart from another only by its **identifier**,
never by a comparison of its whole data.

## Why

An entity's data changes through its life, so a comparison of its data counts one entity as two —
the entity pattern.

## Examples

```pseudo title="Avoid"
function checkIsSameCustomer(a, b)
  return a equals b
```

```pseudo title="Prefer"
function checkIsSameCustomer(a, b)
  return a.id is b.id
```
