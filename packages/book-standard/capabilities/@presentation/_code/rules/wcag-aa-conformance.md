---
level: must
fact-type: artefact-has-measure
about:
  role: artefact
  concept: interface
with: []
tightens: null
---

Every **user** **interface** meets WCAG 2.2 at level AA. Every **theme mode** meets it on its own, Contrast (Minimum) and Non-text Contrast included. Every interactive **element** also works by pointer, touch and **assistive technology**, wherever the **platform** offers them. Focus moves through each **screen** in the order its content is seen. Every **overlay** that holds focus is left by Escape or by its own close **control**. Wherever a **screen** repeats blocks before its content, such as a header and a navigation, its first focusable **element** is a **link** that skips them. An action's **control** carries the same label and the same **accessible name** wherever it appears. A placeholder is no label, only an **example** of the **value**. No **field** blocks pasting or autofill: it accepts a **password** manager's filling, and a one-time code **field** the code the **platform** offers. Every invalid **field** tells **assistive technology** that it is invalid and which **text** describes its **error**. All **revealed content** hover reveals is also reached by focus and by a tap or a long press, and no action appears only on hover. Target Size (Minimum) counts 24 × 24 **layout units** on every **platform**, its hit area included. All **text** is sized relative to the text size the **user** sets on the **platform**, never in fixed pixels alone. No **screen** blocks the **platform**'s zoom or caps it below five times its size. Exempt: the criteria that **rules** of their own hold whole, which are Link Purpose (In Context) and Use of Color.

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
