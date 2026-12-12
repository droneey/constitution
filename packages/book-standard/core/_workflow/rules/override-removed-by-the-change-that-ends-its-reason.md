---
level: must
fact-type: activity-changes-artefact
about:
  role: artefact
  concept: override
with: []
tightens: null
---

Every **override** is removed by the **change** that ends its **reason**.

## Why

An override left after its reason is gone keeps a rule lowered for nothing,
and every later change breaks the rule unseen.

## Examples

```text title="Avoid"
feat: Read tariffs from the vendor API

(the generated tariff table is deleted;
 the override that lowered the file
 length for it stays)
```

```text title="Prefer"
feat: Read tariffs from the vendor API

(the generated tariff table is deleted,
 and with it the override that lowered
 the file length for it)
```
