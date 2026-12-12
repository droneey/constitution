---
level: must
fact-type: artefact-lies-in-artefact
about:
  role: artefact
  concept: text
with:
- presentation
tightens: null
---

All **text** the **program** does not write, such as on a **screen**,
wraps inside its box and never widens the **page**.
Such **text**, such as a web **address**, an email address, a name or the **user**'s input,
breaks where a word would overflow its box, by `overflow-wrap: anywhere`.

## Why

One long word with no place to break pushes its box past the screen,
and the whole page then scrolls sideways — WCAG 2.2, Reflow.

It builds on `wcag-aa-conformance`.

## Examples

```css title="Avoid"
@layer components {
  .customer-email { /* a long address widens the page */
    font-weight: 500;
  }
}
```

```css title="Prefer"
@layer components {
  .customer-email {
    font-weight: 500;
    overflow-wrap: anywhere;
  }
}
```
