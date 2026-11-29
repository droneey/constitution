---
level: must
fact-type: value-written-in-format
about: {role: value, concept: value}
with: [presentation]
tightens: null
---

Every font-size **value**, which sets a font's **visual size**, is set relative to the root font size, never in `px` alone. That holds in a **CSS declaration** and in a **custom property** that holds a font size alike, and the size is set in `rem`, in `em` or `%` that resolves from the root font size or from a size set in `rem`, by `inherit`, or by a math **function**, such as `clamp()`, `calc()`, `min()` or `max()`, each of whose arguments is set in one of these forms or adds a `rem` term. Exempt: the root's own font size, set as a percentage of the browser's default.

## Why

A size in pixels ignores the text size the user set in the browser, so text stays too small for the people who set it larger — WCAG 2.2, Resize Text.

It builds on `wcag-aa-conformance`.

## Examples

```css title="Avoid"
@layer theme {
  :root {
    --font-size-caption: 12px;
  }
}

@layer components {
  .order-total {
    font-size: 20px;
  }
}
```

```css title="Prefer"
@layer theme {
  :root {
    --font-size-caption: 0.75rem;
  }
}

@layer components {
  .order-total {
    font-size: clamp(1.125rem, 1rem + 0.5vw, 1.375rem);
  }
}
```
