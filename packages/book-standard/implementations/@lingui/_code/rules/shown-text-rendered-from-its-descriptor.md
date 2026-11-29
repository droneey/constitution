---
level: should
fact-type: artefact-lies-in-artefact
about: {role: artefact, concept: copy}
with: []
tightens: text-a-person-reads-held-in-a-messages-file
---

All shown **copy**, and all shown **text** that a **dependency** the **program** renders words itself, is rendered from the `msg` descriptor its `.messages` **file** holds. The **code** that shows it hands that descriptor to Lingui, never a `t` or a `<Trans>` with its **text** inline.

## Why

A macro written inline puts the text outside its `.messages` file, inside the code that shows it, so rewording it means editing that code.

## Examples

```tsx title="Avoid"
// src/features/cart/presentation/components/empty-cart.tsx
export const EmptyCart = (): ReactElement => {
  const { t } = useLingui();

  return <p>{t`Your cart is empty`}</p>;
};
```

```tsx title="Prefer"
// src/features/cart/presentation/components/empty-cart.tsx
import * as messages from './empty-cart.messages';

export const EmptyCart = (): ReactElement => {
  const { i18n } = useLingui();

  return <p>{i18n._(messages.emptyCart)}</p>;
};
```
