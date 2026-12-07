---
level: must
fact-type: value-written-in-artefact
about:
  role: value
  concept: design-token
with: []
tightens: null
---

Every **design token** of the **design system** is declared in its **token source**, in the W3C Design Tokens format. The tokens fall into three **token tiers**, primitive, semantic and common, each token in one tier. No **component** reads a **primitive token**, only semantic and **common tokens**. Every **theme mode** resolves the same set of **semantic tokens**. Every `font` and `motion` **semantic token** is one composite, `typography` or `transition`, of **primitive tokens**. Every field of a composite refers to a **primitive token** of the scale that field names: a `typography`'s `fontFamily`, `fontSize`, `fontWeight`, `letterSpacing` and `lineHeight` to `font.family`, `font.size`, `font.weight`, `font.tracking` and `font.leading`, and a `transition`'s `duration` and `delay` to `motion.duration` and its `timingFunction` to `motion.easing`. A **component** reads one **semantic token** for every **theme mode**, never choosing a **value** by the **theme mode** it is shown in where a **semantic token** can carry it.

## Why

Tokens kept apart, or a tier skipped, drift, so a screen no longer matches its design, its other platform or its other theme mode — the W3C Design Tokens format and a single source of truth.

## Examples

```text title="Avoid"
libs/ui/theme/
├── web-colors               the web's values, kept by hand
├── mobile-colors            the mobile app's, copied from them
└── design-tool-library      the design tool's, exported apart
```

```text title="Prefer"
libs/ui/theme/
├── theme.tokens.json        every token
└── generated/               built from it for each platform and the design tool
```
