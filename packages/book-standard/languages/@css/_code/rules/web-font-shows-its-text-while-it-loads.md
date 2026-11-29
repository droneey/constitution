---
level: must
fact-type: artefact-has-artefact
about: {role: artefact, concept: web-font}
with: [browser]
tightens: null
---

Every **web font**, which a **tab** loads, shows its **text** while it loads: its `@font-face` sets a `font-display` of `swap`, `fallback` or `optional`. Exempt: a **web font** that only a browser the **program** itself drives loads, as one that renders a **document** to PDF.

## Why

A font that blocks its text leaves it invisible for up to three seconds on a slow network.

## Examples

```css title="Avoid"
@font-face {
  font-family: "Inter";
  src: url("/fonts/inter.woff2") format("woff2");
  font-display: block;
}
```

```css title="Prefer"
@font-face {
  font-family: "Inter";
  src: url("/fonts/inter.woff2") format("woff2");
  font-display: swap;
}
```
