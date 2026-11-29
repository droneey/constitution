---
level: must
fact-type: artefact-reaches-artefact
about: {role: reached, concept: language-model}
with: []
tightens: null
---

No preview or experimental **language model** is called in production.

## Why

A provider changes and retires a preview at short notice, so the answers of a program in production change or fail with no change of its own.

## Examples

```pseudo title="Avoid"
let ticketSummaryModel = "writer-3-preview-2025-09-10"
```

```pseudo title="Prefer"
let ticketSummaryModel = "writer-2025-06-01"
```
