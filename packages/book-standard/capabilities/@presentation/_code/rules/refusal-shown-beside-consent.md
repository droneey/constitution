---
level: must
fact-type: artefact-lies-beside-artefact
about:
  role: artefact
  concept: control
with:
- people
tightens: null
---

Every **control** that refuses **processing consent** sits beside the one that accepts, with the same **visual size** and the same weight.

## Why

A refusal drawn smaller or fainter than the processing consent beside it steers the user to accept.

## Examples

```pseudo title="Avoid"
ConsentBanner(
  actions: [
    Button(label: "Accept all", variant: Primary, onPress: acceptAll),
    Link(label: "Manage settings", size: Small, onPress: openSettings)
  ]
)
```

```pseudo title="Prefer"
ConsentBanner(
  actions: [
    Button(label: "Reject all", variant: Primary, onPress: rejectAll),
    Button(label: "Accept all", variant: Primary, onPress: acceptAll),
    Link(label: "Manage settings", onPress: openSettings)
  ]
)
```
