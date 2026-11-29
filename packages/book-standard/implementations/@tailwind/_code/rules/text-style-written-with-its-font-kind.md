---
level: must
fact-type: code-uses-value
about: {role: code, concept: component}
with: [design-system]
tightens: null
---

Every **component** whose **class list** sets a **style** of **text** writes the **design system**'s `text-<kind>-<step> font-<kind>`.

## Why

Tailwind's text composite holds every part of a style but its family, so a family written as a primitive token's class keeps its font when the style's token changes.

It builds on `font-token-is-one-typography-composite`.

## Examples

```tsx title="Avoid"
<h2 className="text-title-md font-title-md">{t`Your cart`}</h2>
```

```tsx title="Prefer"
<h2 className="text-title-md font-title">{t`Your cart`}</h2>
```
