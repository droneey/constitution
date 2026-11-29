---
level: should
fact-type: value-written-in-format
about: {role: value, concept: component-variant}
with: [presentation]
tightens: null
---

Every **component variant** that restyles descendants is a `data-*` attribute on their ancestor, which the **stylesheet** resolves.

## Why

A component variant passed down as a prop must be threaded through every descendant it restyles, and a descendant it misses keeps the old look.

It builds on `cascading-variant-set-once-on-ancestor`.

## Examples

```css title="Avoid"
@layer components {
  @scope (.order-card) {
    .title-compact {
      font-size: 1rem;
    }

    .total-compact {
      font-size: 0.875rem;
    }
  }
}
```

```css title="Prefer"
@layer components {
  @scope (.order-card) {
    :scope[data-density="compact"] {
      & .title {
        font-size: 1rem;
      }

      & .total {
        font-size: 0.875rem;
      }
    }
  }
}
```
