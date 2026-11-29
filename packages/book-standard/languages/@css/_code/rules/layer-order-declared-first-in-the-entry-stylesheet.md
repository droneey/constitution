---
level: must
fact-type: code-lies-in-artefact
about: {role: container, concept: entry-stylesheet}
with: []
tightens: null
---

The **layer order** is declared at the top of the **entry stylesheet**, before any **cascade layer** is filled.

## Why

A cascade layer filled before the layer order is declared takes its place in it by accident, so its styles win over others, or lose to them, in an order nobody chose.

## Examples

```css title="Avoid"
/* src/styles/main.css */
@import "./components.css" layer(components);
@import "./reset.css" layer(reset);
@layer reset, base, theme, components;
```

```css title="Prefer"
/* src/styles/main.css */
@layer reset, base, theme, components;

@import "./reset.css" layer(reset);
@import "./components.css" layer(components);
```
