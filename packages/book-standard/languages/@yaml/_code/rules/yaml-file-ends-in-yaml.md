---
level: must
fact-type: artefact-carries-mark
about:
  role: artefact
  concept: file
with: []
tightens: format-has-one-extension
---

Every YAML **file** ends in `.yaml`, never `.yml`.
Exempt: a **file** a **tool** reads only by a fixed **name**.

## Why

Two spellings split every glob, tool and reader that looks for YAML files,
so a file in the other spelling goes unchecked,
and `.yaml` is the one the format's own site asks for — the YAML FAQ.

## Examples

```text title="Avoid"
deploy/
├── invoices.yaml
└── orders.yml
```

```text title="Prefer"
deploy/
├── invoices.yaml
└── orders.yaml
```
