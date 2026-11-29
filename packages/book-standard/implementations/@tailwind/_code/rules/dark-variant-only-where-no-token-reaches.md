---
level: must
fact-type: code-uses-value
about: {role: code, concept: component}
with: [design-system]
tightens: null
---

No **component** writes a `dark:` **CSS class** where a **design token** of the **design system** can say it.

## Why

A component that writes its own `dark:` classes holds a second dark palette, which the next change of the theme misses.

It builds on `theme-modes-share-one-token-set`.

## Examples

```tsx title="Avoid"
<section className="bg-white text-gray-900 dark:bg-gray-900 dark:text-white">{children}</section>
```

```tsx title="Prefer"
<section className="bg-surface text-on-surface">{children}</section>
```
