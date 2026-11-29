---
level: must
fact-type: artefact-refers-to-artefact
about: {role: referrer, concept: css-class}
with: [design-system]
tightens: null
---

Every **CSS class** names only the **colours** of **semantic tokens** and **common tokens**, never a **primitive token**'s **colour** or a palette Tailwind ships.

## Why

A class that names a primitive colour or a shipped palette skips the semantic layer and keeps its colour when the theme or the mode remaps the rest; a utility exists only for what `@theme` aliases, so a primitive token left out of it cannot be written in a class.

It builds on `component-never-reads-a-primitive-token`.

## Examples

```tsx title="Avoid"
<p className="text-red-600">{t`This coupon has expired`}</p>
```

```tsx title="Prefer"
<p className="text-danger">{t`This coupon has expired`}</p>
```
