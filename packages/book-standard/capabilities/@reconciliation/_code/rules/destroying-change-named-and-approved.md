---
level: must
fact-type: value-holds-value
about:
  role: whole
  concept: reconciliation-plan
with: []
tightens: null
---

Every **change of the managed world**
that destroys something is named in its **reconciliation plan**
and applied only on explicit approval.
A **reconciliation plan** names each such **planned** change,
and a **reconciliation apply** carries one out only when it is explicitly approved.

## Why

A destroyed resource cannot be restored, so one destroyed unseen or unasked is lost for good —
fail-safe defaults.

## Examples

```text title="Avoid"
$ sitectl plan site.config
3 changes
  + record api       CNAME api.shop.example.net
  ~ record www       ttl 300 -> 600
  ~ bucket invoices  region eu-west -> eu-central
```

```text title="Prefer"
$ sitectl plan site.config
4 changes, 1 destroys
  + create    record api       CNAME api.shop.example.net
  ~ update    record www       ttl 300 -> 600
  - DESTROY   bucket invoices  a region change replaces it
  + create    bucket invoices  region eu-central
```
