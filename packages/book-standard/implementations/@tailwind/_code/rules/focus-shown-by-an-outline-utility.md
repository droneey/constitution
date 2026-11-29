---
level: must
fact-type: artefact-has-artefact
about: {role: artefact, concept: style}
with: []
tightens: focus-ring-drawn-as-an-outline
---

Every focus ring is an outline **style**, from Tailwind's `outline-*` utilities or the project's own `@utility`, or a ring beside `outline-hidden`. No other **CSS class** removes an outline.

## Why

A class that removes the outline with no ring in its place leaves a keyboard user unable to see where focus is, and `outline-hidden` keeps a transparent outline that forced-colors mode repaints — WCAG 2.2, Focus Visible.

## Examples

```tsx title="Avoid"
<button className="rounded-md outline-none focus-visible:shadow-focus">{t`Pay`}</button>
```

```tsx title="Prefer"
<button
  className="rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
>
  {t`Pay`}
</button>
```
