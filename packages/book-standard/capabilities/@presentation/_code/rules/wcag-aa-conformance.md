---
level: must
fact-type: artefact-has-measure
about: {role: artefact, concept: interface}
with: []
tightens: null
---

Every **user** **interface** meets WCAG 2.2 at level AA. Exempt: the criteria that **rules** of their own hold whole, which are Link Purpose (In Context), Use of Color, Keyboard, Label in Name, Focus Order, Focus Visible, Focus Not Obscured (Minimum), Target Size (Minimum), Dragging Movements, Content on Hover or Focus, Orientation, Timing Adjustable, Contrast (Minimum), Non-text Contrast, **Status Messages**, Consistent Identification, Consistent Help, Error Suggestion, Language of Page, Language of Parts, Identify Input Purpose, Redundant Entry and Accessible Authentication (Minimum).

## Why

An interface below that bar shuts out the people who rely on assistive technology, and breaks the accessibility laws that cite it, the European Accessibility Act through EN 301 549 among them — WCAG 2.2, level AA.

## Examples

```pseudo title="Avoid"
function SalesChart({ sales })
  return Image({ source: sales.chartImage })   # no text for what the chart shows
```

```pseudo title="Prefer"
function SalesChart({ sales })
  return Image({
    source: sales.chartImage,
    description: "Sales rose " + sales.growth + " in " + sales.month
  })
```
