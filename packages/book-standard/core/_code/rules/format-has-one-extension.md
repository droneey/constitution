---
level: must
fact-type: artefact-carries-mark
about:
  role: artefact
  concept: file
with: []
tightens: null
---

Every **file** of one **format** carries the same **extension** across the **repository**.
Exempt: a **file** a **tool** reads by a fixed **name** alone.

## Why

A format spelled two ways is missed by every glob,
tool and reader that looks for one spelling of it.

## Examples

```text title="Avoid"
ci/pipeline.yml
config/orders.yaml
config/payments.yml
```

```text title="Prefer"
ci/pipeline.yaml
config/orders.yaml
config/payments.yaml
```
