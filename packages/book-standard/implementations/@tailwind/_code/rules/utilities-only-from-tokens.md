---
level: must
fact-type: code-uses-value
about:
  role: code
  concept: class-list
with: []
tightens: null
---

Every **class list** writes only the utilities of the **design tokens**,
never a step of Tailwind's own scales that names no token, such as `text-sm`, `leading-6`,
`tracking-wide`, `font-mono` or a radius step the project's tokens leave to Tailwind,
`${parameter.default-radius-steps}`.
An arbitrary **value** is written only where it assigns a token's variable, under a **suppression**.
Every **class list** that sets a **style** of **text** writes `text-<kind>-<step> font-<kind>`.
No **class list** holds the important modifier, a viewport-width class such as `w-screen`,
or `transition-all`.

## Why

A value outside the tokens follows no theme or mode,
a default step reads Tailwind's value rather than the design system's,
and the banned classes slip past the stylesheet rules they break — Tailwind CSS v4 theme variables.

## Examples

```tsx title="Avoid"
<p className="mt-[13px] w-screen text-sm text-[#6b7280] transition-all">{t`Free shipping over $50`}</p>
```

```tsx title="Prefer"
<p className="mt-stack-sm w-full text-body-md font-body text-on-surface-muted">{t`Free shipping over $50`}</p>
```
