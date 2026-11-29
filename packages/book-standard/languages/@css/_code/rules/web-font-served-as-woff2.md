---
level: must
fact-type: artefact-has-artefact
about: {role: artefact, concept: web-font}
with: [browser]
tightens: null
---

Every **web font**, which a **tab** loads, is served as WOFF2 alone. Exempt: a **web font** that only a browser the **program** itself drives loads, as one that renders a **document** to PDF.

## Why

A font served in a heavier form costs every visitor its bytes, though every current browser reads WOFF2.

## Examples

```css title="Avoid"
@font-face {
  font-family: "Inter";
  src:
    url("/fonts/inter.woff2") format("woff2"),
    url("/fonts/inter.woff") format("woff"),
    url("/fonts/inter.ttf") format("truetype");
  font-display: swap;
}
```

```css title="Prefer"
@font-face {
  font-family: "Inter";
  src: url("/fonts/inter.woff2") format("woff2");
  font-display: swap;
}
```
