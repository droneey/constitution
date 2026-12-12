---
level: must
fact-type: activity-precedes-activity
about:
  role: later
  concept: change
with: []
tightens: null
---

Every **change** reaches the **main line** through a reviewed **change request**.
Exempt: the **release automation**'s **release commit** and **release tag**.

## Why

Review is the last point where a person sees the change before it ships,
and a change that skips it ships unseen.

## Examples

```text title="Avoid"
main:  c3  d4 (fix: Round invoice totals, pushed directly)
```

```text title="Prefer"
change request #131  fix/131-invoice-rounding -> main
  review: approved by Ann Lee
main:  c3  d4 (fix: Round invoice totals (#131))
```
