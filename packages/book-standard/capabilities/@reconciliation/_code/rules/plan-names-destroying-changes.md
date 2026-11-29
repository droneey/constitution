---
level: must
fact-type: value-holds-value
about: {role: whole, concept: reconciliation-plan}
with: []
tightens: null
---

Every **reconciliation plan** names each **planned** **change of the managed world** that destroys something.

## Why

A destroyed resource cannot be restored, so one destroyed unseen is lost for good.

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
