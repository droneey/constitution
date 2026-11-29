---
level: must
fact-type: function-returns-value
about: {role: function, concept: function}
with: []
tightens: null
---

Every declared return **type** is no wider than what its **function** returns. Exempt: a **function** that returns a **contract**, such as a **TypeScript interface**, in place of its **implementation**'s **type**.

## Why

A wider annotation throws away what the compiler knew, and every caller narrows again.

## Examples

```ts title="Avoid"
export const Cart = {
  countLines: (cart: Cart): number | undefined => cart.lines.length,
};
```

```ts title="Prefer"
export const Cart = {
  countLines: (cart: Cart): number => cart.lines.length,
};
```
