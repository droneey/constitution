---
level: must
fact-type: artefact-conveys-meaning
about: {role: artefact, concept: element}
with: []
tightens: null
---

Every **element** focused from the keyboard shows that it has focus. No indicator of keyboard focus is removed without a replacement.

## Why

A keyboard user who cannot see focus does not know where they are — WCAG 2.2, Focus Visible.

## Examples

```pseudo title="Avoid"
buttonStyle = {
  background: tokens.color.action,
  focusRing: none   # nothing replaces the platform's ring
}
```

```pseudo title="Prefer"
buttonStyle = {
  background: tokens.color.action,
  focusRing: {
    width: tokens.size.focusRing,
    offset: tokens.space.focusRing,
    color: tokens.color.focus
  }
}
```
