---
level: must
fact-type: artefact-lies-in-artefact
about: {role: artefact, concept: copy}
with: []
tightens: user-facing-text-from-the-catalogue
---

All shown **copy**, and all shown **text** that a **dependency** the **program** renders words itself, reaches the **catalogue** through a Lingui macro, never a bare **literal** or an id built by hand. Exempt: an **error**'s **debug text**.

## Why

Extraction finds a message only in a macro, so a bare literal never reaches the catalogue, and an id built by hand matches no message it extracts.

## Examples

```tsx title="Avoid"
export const EmptyCart = (): ReactElement => {
  const { i18n } = useLingui();

  return <p>{i18n._('cart.empty')}</p>;
};
```

```tsx title="Prefer"
// src/features/cart/presentation/components/empty-cart.messages.ts
export const emptyCart = msg`Your cart is empty`;

// src/features/cart/presentation/components/empty-cart.tsx
import * as messages from './empty-cart.messages';

export const EmptyCart = (): ReactElement => {
  const { i18n } = useLingui();

  return <p>{i18n._(messages.emptyCart)}</p>;
};
```
