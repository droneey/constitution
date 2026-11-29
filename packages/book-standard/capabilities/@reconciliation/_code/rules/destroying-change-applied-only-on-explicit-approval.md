---
level: must
fact-type: code-performs-effect
about: {role: effect, concept: managed-world-change}
with: []
tightens: null
---

Every **change of the managed world** that destroys something is carried out by a **reconciliation apply** only when explicitly approved.

## Why

A destroyed resource cannot be restored, so one destroyed unasked is lost for good — fail-safe defaults.

## Examples

```text title="Avoid"
$ sitectl apply site.config
  + create    record api
  - DESTROY   bucket invoices
Applied 2 changes.
```

```text title="Prefer"
$ sitectl apply site.config
  + create    record api
  - DESTROY   bucket invoices
Destroy bucket invoices? Type its name to approve: invoices
Applied 2 changes.

$ sitectl apply site.config --approve-destroy bucket/invoices
```
