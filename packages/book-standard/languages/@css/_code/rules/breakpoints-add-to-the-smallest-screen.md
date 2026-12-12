---
level: should
fact-type: code-lies-in-code
about:
  role: part
  concept: style
with: []
tightens: null
---

Every breakpoint adds **styles** from a minimum width to base **styles**
that serve the smallest screen.
It never undoes for narrow screens a **style** set for wide ones.

## Why

A style set for wide screens must be undone in full for narrow ones,
and what an undo misses breaks the smallest screen, which nobody on a wide one sees — mobile first.

## Examples

```css title="Avoid"
@layer layouts {
  .checkout-layout {
    display: grid;
    grid-template-columns: 1fr 22rem;
  }

  @media (width < 48rem) {
    .checkout-layout {
      grid-template-columns: 1fr;
    }
  }
}
```

```css title="Prefer"
@layer layouts {
  .checkout-layout {
    display: grid;
  }

  @media (width >= 48rem) {
    .checkout-layout {
      grid-template-columns: 1fr 22rem;
    }
  }
}
```
