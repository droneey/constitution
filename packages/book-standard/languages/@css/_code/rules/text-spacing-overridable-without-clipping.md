---
level: must
fact-type: artefact-lies-in-artefact
about: {role: artefact, concept: text}
with: [presentation]
tightens: null
---

No box that shows **text** clips it when the **user** widens its spacing. No such box fixes its height while hiding its overflow, so **text** stays whole when the **user** sets line height to 1.5 times the font size, paragraph spacing to 2 times, letter spacing to 0.12 times and word spacing to 0.16 times. Exempt: a box visually hidden for **assistive technology**, and **text** cut to fit whose whole **text** can be reached.

## Why

People with low vision or dyslexia widen the spacing to read at all, and a box of fixed height cuts off what no longer fits — WCAG 2.2, Text Spacing.

It builds on `wcag-aa-conformance`.

## Examples

```css title="Avoid"
@layer components {
  .order-note {
    block-size: 3rem;
    overflow: hidden;
  }
}
```

```css title="Prefer"
@layer components {
  .order-note {
    min-block-size: 3rem;
  }
}
```
