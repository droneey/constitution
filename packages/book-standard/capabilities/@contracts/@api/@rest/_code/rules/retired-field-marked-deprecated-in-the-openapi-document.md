---
level: must
fact-type: artefact-carries-mark
about: {role: artefact, concept: openapi-document}
with: []
tightens: null
---

Every field a **REST API** retires is marked `deprecated` in its **OpenAPI document**, naming its replacement and its removal date.

## Why

A field has no header of its own, so one retired without the mark in the contract disappears from under a caller and a generated client that never learned it was going.

## Examples

```text title="Avoid"
Order:
  properties:
    total:
      type: string
    amount:
      type: string
```

```text title="Prefer"
Order:
  properties:
    total:
      type: string
      deprecated: true
      description: Retired; read amount. Removed on 2027-06-01.
    amount:
      type: string
```
