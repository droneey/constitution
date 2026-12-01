---
level: must
fact-type: artefact-has-measure
about:
  role: artefact
  concept: text
with: []
tightens: null
---

All **text** follows the system's **text** size up to its largest accessibility size, shown whole at each, never clipped or overlapped. Exempt: **text** cut to fit whose whole **text** can be reached.

## Why

A person who set a larger text size cannot read an app that ignores it, nor text its layout clips — WCAG 2.2, Resize Text.

It builds on `wcag-aa-conformance`.

## Examples

```swift title="Avoid"
Text(order.title)
    .font(.system(size: 15))   // stays 15 points at every text size
    .frame(height: 20)
```

```swift title="Prefer"
Text(order.title)
    .font(.body)
```
