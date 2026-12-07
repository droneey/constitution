---
level: must
fact-type: code-holds-resource
about:
  role: resource
  concept: lock
with: []
tightens: null
---

Every set of **locks** held at once is taken in one fixed order.

## Why

Two holders that take the same locks in two orders each wait for the lock the other holds, and under load every piece of work that needs either lock stops for good — deadlock avoidance.

## Examples

```pseudo title="Avoid"
function transfer(from, to, amount)
  using fromLock = lock(from)
  using toLock = lock(to)
  move(amount, from, to)
```

```pseudo title="Prefer"
function transfer(from, to, amount)
  let [first, second] = sortById([from, to])
  using firstLock = lock(first)
  using secondLock = lock(second)
  move(amount, from, to)
```
