---
level: must
fact-type: code-uses-value
about: {role: code, concept: class-list}
with: []
tightens: null
---

Every **class list** writes only utilities of the **design tokens**, never an arbitrary **value** but one that assigns a **design token**'s variable, each with a **suppression** that says why. That holds for a **colour**, a **visual size** or a **value** of any other kind.

## Why

An arbitrary value sits outside the tokens, where no theme and no mode reaches it, so it stays as it was when the theme or the mode changes everything around it — a single source of truth.

It builds on `tokens-single-source-of-appearance`.

## Examples

```tsx title="Avoid"
<p className="mt-[13px] text-[#6b7280]">{t`Free shipping over $50`}</p>
```

```tsx title="Prefer"
<p className="mt-stack-sm text-on-surface-muted">{t`Free shipping over $50`}</p>
```
