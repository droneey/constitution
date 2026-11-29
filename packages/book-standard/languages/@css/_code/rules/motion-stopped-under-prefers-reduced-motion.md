---
level: must
fact-type: code-lies-in-code
about: {role: part, concept: transition}
with: [presentation]
tightens: null
---

Wherever the media feature `prefers-reduced-motion` is `reduce`, the **stylesheet** stops every **transition** and animation that moves, scales or turns what the **screen** shows and is not essential.

## Why

The media query is the one place a stylesheet learns that the person asked for less motion, so motion left outside it reaches the people it makes ill.

It builds on `reduced-motion-honoured`.

## Examples

```css title="Avoid"
@layer components {
  .cart-drawer {
    transition: translate 250ms ease-out;
  }
}
```

```css title="Prefer"
@layer components {
  .cart-drawer {
    transition: translate 250ms ease-out;
  }

  @media (prefers-reduced-motion: reduce) {
    .cart-drawer {
      transition: none;
    }
  }
}
```
