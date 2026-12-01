---
level: must
fact-type: confirmation-covers-activity
about:
  role: activity
  concept: irreversible-operation
with: []
tightens: null
---

While no explicit **confirmation** names its **run**, at the **run** or in advance, every **irreversible operation** against a **live system** shows only what it would do, changing nothing.

## Why

An irreversible operation started by a slip reaches data others rely on, and no better test or later fix undoes it.

## Examples

```pseudo title="Avoid"
# entrypoints/purge-stale-carts/main
function main(args)
  let stale = carts.listOlderThan(staleAge)

  carts.remove(stale)
```

```pseudo title="Prefer"
# entrypoints/purge-stale-carts/main
function main(args)
  let stale = carts.listOlderThan(staleAge)

  if not args.isConfirmed then
    printPlan(stale)

    return

  carts.remove(stale)
```
