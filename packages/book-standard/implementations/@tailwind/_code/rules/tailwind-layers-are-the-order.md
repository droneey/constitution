---
level: must
fact-type: code-lies-in-artefact
about: {role: container, concept: entry-stylesheet}
with: []
tightens: layer-order-declared-first-in-the-entry-stylesheet
---

The **entry stylesheet** declares Tailwind's **layer order** first, `theme, base, components, utilities`, with each layer of the project's own named in it.

## Why

A layer named first by Tailwind's own import, or by a stylesheet of the project, takes its place by accident, so a utility loses to a rule it should override.

## Examples

```css title="Avoid"
/* src/styles.css */
@import 'tailwindcss';
@import './tokens.css' layer(tokens);
```

```css title="Prefer"
/* src/styles.css */
@layer theme, base, tokens, components, utilities;

@import 'tailwindcss';
@import './tokens.css' layer(tokens);
```
