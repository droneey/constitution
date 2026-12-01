---
level: must
fact-type: artefact-pinned-to-release
about:
  role: artefact
  concept: language-model
with: []
tightens: null
---

Every **language model** the **program** calls, a fallback included, is named by its **model snapshot**, never by an alias. That **model snapshot**, and each **setting** shaping its **output**, is fixed in the **artefact** or its **prompt** version, never read from **environment variables** or another **store**. No preview or experimental **language model** is called in production. Exempt: from the second sentence, a choice among the **language models** and the **settings** so fixed that a **person** or a team makes, such as one a **store** holds.

## Why

A provider moves an alias and retires a preview at short notice, and a model read from outside the artefact changes outside every check, so the program answers differently with no change anyone reviewed.

## Examples

```pseudo title="Avoid"
let ticketSummaryModels = {
  primary: "writer-latest",
  fallback: "writer-mini",
}
```

```pseudo title="Prefer"
let ticketSummaryModels = {
  primary: "writer-2025-06-01",
  fallback: "writer-mini-2025-04-15",
}
```
