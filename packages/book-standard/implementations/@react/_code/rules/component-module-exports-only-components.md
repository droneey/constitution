---
level: must
fact-type: artefact-has-concern
about: {role: artefact, concept: file}
with: []
tightens: file-holds-one-topic
---

Every **file** that exports a **component** exports only **components** and their **types**. A **React hook**, a **constant** or a **React context** the **component** shares sits in a **file** of its own. Exempt: an export the **file**'s **framework** requires of it, such as a route's **settings**; and a **file** of a **program** no bundler with Fast Refresh serves, such as a terminal **program**.

## Why

Fast Refresh keeps a component's state across an edit only in a module whose every export is a component, a type being gone once compiled, and reloads any other module whole, so the screen being worked on loses its state at every save — React's Fast Refresh.

## Examples

```tsx title="Avoid"
export const useCart = (): Cart => use(CartContext);

export const CartSummary = (): ReactElement => <Total of={useCart()} />;
```

```tsx title="Prefer"
// hooks/use-cart.ts
export const useCart = (): Cart => use(CartContext);

// cart-summary.tsx
export const CartSummary = (): ReactElement => <Total of={useCart()} />;
```
