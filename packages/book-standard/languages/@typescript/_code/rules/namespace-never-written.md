---
level: must
fact-type: code-lies-in-code
about: {role: whole, concept: code}
with: []
tightens: null
---

No namespace is written, by `namespace` or by a `module` block named by an **identifier**, an ambient one included. A **library**'s **types** are described by `declare module '<name>'`, and a global the runtime or a **library** provides by `declare global`. Exempt: a `namespace` inside `declare global` that merges into one a **library** or the runtime declares, such as the runtime's interface of **environment variables**, under a **suppression** that names it.

## Why

A namespace is an older second way to group what a module already groups; one that holds values compiles to an object no import rule can see into, and a declared one types a global that no import names, so no reader can trace it to its source.

## Examples

```ts title="Avoid"
export namespace Cart {
  export const checkIsEmpty = (cart: Cart): boolean => cart.lines.length === 0;
}
```

```ts title="Prefer"
export const Cart = {
  checkIsEmpty: (cart: Cart): boolean => cart.lines.length === 0,
};
```
