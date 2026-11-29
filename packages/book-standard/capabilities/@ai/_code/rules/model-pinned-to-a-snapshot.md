---
level: must
fact-type: artefact-pinned-to-release
about: {role: artefact, concept: language-model}
with: []
tightens: null
---

Every **language model** the **program** calls, a fallback included, is named by its **model snapshot**, never by an alias.

## Why

A provider moves an alias at short notice, so the program's answers change with no change of its own.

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
