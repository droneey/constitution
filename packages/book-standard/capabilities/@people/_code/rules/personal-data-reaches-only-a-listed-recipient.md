---
level: must
fact-type: artefact-reaches-artefact
about:
  role: reacher
  concept: personal-data
with: []
tightens: null
---

All **personal data** reaches only a **data recipient** the **inventory** lists.

## Why

Data handed to a party nobody listed is data no request to export or erase reaches,
under terms nobody read.

## Examples

```text title="Avoid"
email address
  inventory lists   mail provider
  code sends to     mail provider, review widget
```

```text title="Prefer"
email address
  inventory lists   mail provider, review widget
                    (processors, under terms)
  code sends to     mail provider, review widget
```
