---
level: must
fact-type: value-compared-by-value
about: {role: value, concept: list}
with: []
tightens: null
---

Every order a **list** is paged over ends on a key no two of its items share.

## Why

An order with ties returns tied rows in another order on each page, so a cursor taken at a tie skips some of them and repeats others.

## Examples

```pseudo title="Avoid"
let ordersPageOrder = [
  { field: "placedAt", direction: "descending" },
]
```

```pseudo title="Prefer"
let ordersPageOrder = [
  { field: "placedAt", direction: "descending" },
  { field: "id", direction: "descending" },
]
```
