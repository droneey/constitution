---
level: must
fact-type: artefact-has-measure
about: {role: artefact, concept: screen}
with: []
tightens: null
---

No **screen** locks its orientation. Each works in portrait and in landscape. Exempt: a **screen** to which one orientation is essential, such as a piano keyboard or a cheque to photograph.

## Why

A person whose device is mounted in one orientation cannot turn it, so a locked screen shuts them out — WCAG 2.2, Orientation.

## Examples

```pseudo title="Avoid"
defineScreen({
  name: "OrderHistory",
  orientation: Portrait   # nothing about orders needs it
})
```

```pseudo title="Prefer"
defineScreen({
  name: "OrderHistory"
})

defineScreen({
  name: "ScanCheque",
  orientation: Landscape   # Why: a cheque is photographed lengthwise
})
```
