---
level: must
fact-type: value-written-in-artefact
about:
  role: value
  concept: value
with: []
tightens: null
---

Every **value** an **element**'s inline `style` holds is a custom property's,
in an object **literal**.
Exempt: geometry a positioning **library** computes, under a **suppression** that says so.

## Why

An inline visual value sits outside the tokens, where no theme and no mode reaches it,
while a custom property only passes data to the styles that use it.

It builds on `tokens-single-source-of-appearance`.

## Examples

```tsx title="Avoid"
<div style={{ width: `${progress * 100}%`, backgroundColor: '#16a34a' }} />
```

```tsx title="Prefer"
<div className="w-(--progress) bg-success" style={{ '--progress': `${progress * 100}%` }} />
```
