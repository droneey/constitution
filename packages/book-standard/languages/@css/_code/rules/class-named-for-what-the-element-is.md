---
level: should
fact-type: name-conveys-meaning
about:
  role: name
  concept: css-class
with: []
tightens: null
---

Every **CSS class** the project declares names what its element is, never how it looks. Exempt: a **utility class**, whose name is the decision it applies.

## Why

A name that says what an element is stays true when its look changes; one that says how it looks lies after the first redesign.

## Examples

```css title="Avoid"
@layer components {
  .red-bold-text {
    color: var(--color-danger);
    font-weight: 700;
  }
}
```

```css title="Prefer"
@layer components {
  .overdue-notice {
    color: var(--color-danger);
    font-weight: 700;
  }
}
```
