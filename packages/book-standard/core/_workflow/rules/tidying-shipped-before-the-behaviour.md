---
level: should
fact-type: activity-precedes-activity
about: {role: earlier, concept: tidying}
with: []
tightens: null
---

Every **tidying** ships before the **change of behaviour** that needs it, as its own **change**. Exempt: a **tidying** that stays within the **files** the **change of behaviour** touches.

## Why

A change that mixes a tidying with a change of behaviour hides the behaviour among moved lines, so a reviewer cannot tell which line changed what the program does.

## Examples

```text title="Avoid"
feat: Refund paid orders

 34 files changed
 # Payment renamed to Charge everywhere
```

```text title="Prefer"
refactor: Rename Payment to Charge

 31 files changed

feat: Refund paid orders

 3 files changed
```
