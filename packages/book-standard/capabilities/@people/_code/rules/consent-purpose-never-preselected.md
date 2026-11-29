---
level: must
fact-type: processing-consent-allows-processing
about: {role: consent, concept: processing-consent}
with: []
tightens: null
---

No purpose of **processing consent** is preselected.

## Why

A box ticked in advance is processing consent taken, not given.

## Examples

```text title="Avoid"
Allow these?
  [x] Analytics
  [x] Advertising
  [Save]
```

```text title="Prefer"
Allow these?
  [ ] Analytics
  [ ] Advertising
  [Save]
```
