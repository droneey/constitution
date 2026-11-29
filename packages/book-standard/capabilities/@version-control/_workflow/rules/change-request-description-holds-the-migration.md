---
level: should
fact-type: activity-gives-knowledge
about: {role: activity, concept: change-request}
with: []
tightens: null
---

Every **change request** whose **change** a consumer has to adapt to holds, in its **description**, the upgrade path its consumers follow: the steps by which they adapt to it.

## Why

A break described without its upgrade path is reviewed without anyone checking that consumers can follow it, and the release notes later have nothing to give them.

## Examples

```text title="Avoid"
feat!: Return order totals as minor units

Totals are integers of cents now, not decimal strings.
```

```text title="Prefer"
feat!: Return order totals as minor units

Totals are integers of cents now, not decimal strings.

Upgrade path
1. Read `total` as an integer of cents.
2. Divide by 100 where a decimal amount is shown.
3. Drop the parsing of `total` as a string.
```
