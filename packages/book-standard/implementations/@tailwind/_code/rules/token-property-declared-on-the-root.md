---
level: must
fact-type: code-lies-in-artefact
about: {role: code, concept: custom-property}
with: [design-system]
tightens: null
---

Every **custom property** a **theme** alias reads, such as one of a **design token** of the **design system**, is declared on the root.

## Why

Under `@theme inline` a utility reads the property where it is used, so outside the subtree that declares it the utility resolves to nothing.

It builds on `tokens-single-source-of-appearance`.

## Examples

```css title="Avoid"
@layer theme {
  .card {
    --space-inset-md: 1rem;
  }
}
```

```css title="Prefer"
@layer theme {
  :root {
    --space-inset-md: 1rem;
  }
}
```
