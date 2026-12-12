---
level: must
fact-type: value-written-in-artefact
about:
  role: artefact
  concept: set-member
with: []
tightens: null
---

Every **member** of an **enumeration** of another party's codes has its code written out.
It never takes a code the **language** counts from the **members**' order.

## Why

A code counted from the order shifts when a member is added, moved or removed,
so the program sends and reads codes the party that owns them gives other meanings,
and every check passes.

## Examples

```pseudo title="Avoid"
enum CarrierServiceCode
  Standard
  Express
  Overnight
```

```pseudo title="Prefer"
enum CarrierServiceCode
  Standard = 1
  Express = 2
  Overnight = 4
```
