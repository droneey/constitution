---
level: must
fact-type: value-interpreted-under-ambient-value
about:
  role: value
  concept: time
with: []
tightens: null
---

Every **time** is read in a zone the **code** names, never in the machine's zone by default.

## Why

A time read in the machine's zone changes its meaning with the machine the program runs on,
so a deployment in another zone moves every time it reads.

## Examples

```pseudo title="Avoid"
let today = clock.readDate()
let report = computeDailySales(orders, today)
```

```pseudo title="Prefer"
let today = clock.readDate(in: store.zone)
let report = computeDailySales(orders, today)
```
