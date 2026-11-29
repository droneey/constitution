---
level: must
fact-type: artefact-named-after-artefact
about: {role: named, concept: custom-property}
with: []
tightens: null
---

Every typography **design token** reaches Tailwind as its **text** composite. The composite is the **custom property** `--text-<kind>-<step>` with `--text-<kind>-<step>--line-height`, `--text-<kind>-<step>--letter-spacing` and `--text-<kind>-<step>--font-weight`, each the alias of the part's own property, so one **CSS class**, `text-<kind>-<step>`, sets the **style** of **text**.

## Why

A style of text set part by part takes several classes that must change together, and one of them is missed when the style changes.

It builds on `font-token-is-one-typography-composite`.

## Examples

```css title="Avoid"
@theme inline {
  --text-body-md: var(--font-body-md-size);
  --leading-body-md: var(--font-body-md-line-height);
  --tracking-body-md: var(--font-body-md-letter-spacing);
}
```

```css title="Prefer"
@theme inline {
  --text-body-md: var(--font-body-md-size);
  --text-body-md--line-height: var(--font-body-md-line-height);
  --text-body-md--letter-spacing: var(--font-body-md-letter-spacing);
  --text-body-md--font-weight: var(--font-body-md-weight);
}
```
