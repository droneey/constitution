---
level: should
fact-type: value-written-in-artefact
about: {role: value, concept: model-snapshot}
with: []
tightens: null
---

Every pinned **model snapshot** has the retirement date its provider announced recorded beside its pin.

## Why

A provider retires a model snapshot on a date it announces, and after it every call to the pin fails, so a pin nobody watches turns stability into an outage.

## Examples

```pseudo title="Avoid"
let ticketSummaryModel = {
  snapshot: "writer-2025-06-01",
}
```

```pseudo title="Prefer"
let ticketSummaryModel = {
  snapshot: "writer-2025-06-01",
  retiresOn: 2026-12-01,
}
```
