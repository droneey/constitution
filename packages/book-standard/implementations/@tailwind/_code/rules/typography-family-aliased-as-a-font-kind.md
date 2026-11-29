---
level: must
fact-type: artefact-named-after-artefact
about: {role: named, concept: custom-property}
with: [design-system]
tightens: null
---

Every kind of **text** in the **design system** has one `--font-<kind>` **custom property**, an alias of its **styles**' family, which the **text** composite lacks.

## Why

Tailwind's text composite holds every part of a style but its family, so a family written as a primitive token's class keeps its font when the style's token changes.

It builds on `font-token-is-one-typography-composite`.

## Examples

```css title="Avoid"
@theme inline {
  --font-body-sm: var(--font-body-sm-family);
  --font-body-md: var(--font-body-md-family);
  --font-body-lg: var(--font-body-lg-family);
}
```

```css title="Prefer"
@theme inline {
  --font-body: var(--font-body-md-family);
  --font-title: var(--font-title-md-family);
}
```
