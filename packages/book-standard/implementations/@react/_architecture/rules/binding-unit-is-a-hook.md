---
level: must
fact-type: code-receives-dependency
about:
  role: code
  concept: binding-unit
with: []
tightens: unit-handed-its-dependencies
---

Every **binding unit** is a **React hook** that takes its **use case** from the **React context** a **provider** supplies and calls it. Exempt: a **binding unit** for a **caller outside React**.

## Why

A binding unit that builds or imports its use case cannot be handed another in a spec, and one that is no hook cannot follow the operation's state as React renders; a hook takes the use case the composition root put in the providers' context.

## Examples

```ts title="Avoid"
// src/features/cart/presentation/bindings/commands/add-to-cart.ts
export const createAddToCartBinding =
  (addToCart: AddToCart) =>
  (input: AddToCartForm): Promise<void> =>
    addToCart(parseAddToCartInput(input));
```

```ts title="Prefer"
// src/features/cart/presentation/bindings/commands/add-to-cart.hooks.ts
export const useAddToCart = (): ((input: AddToCartForm) => Promise<void>) => {
  const { addToCart } = use(UseCasesContext);

  return (input) => addToCart(parseAddToCartInput(input));
};
```
