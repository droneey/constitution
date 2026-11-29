---
level: must
fact-type: code-holds-resource
about: {role: resource, concept: lock}
with: []
tightens: null
---

Every set of **locks** that **work** holds at once is taken in one fixed order.

## Why

Locks taken in two orders by two pieces of work deadlock under load, and the deadlock shows only when their timing meets.

## Examples

```pseudo title="Avoid"
function transfer({ from, to, amount })
  using fromLock = lock(from)
  using toLock = lock(to)
  moveFunds({ from, to, amount })
```

```pseudo title="Prefer"
function transfer({ from, to, amount })
  let [first, second] = sortBy([from, to], account -> account.id)

  using firstLock = lock(first)
  using secondLock = lock(second)
  moveFunds({ from, to, amount })
```
