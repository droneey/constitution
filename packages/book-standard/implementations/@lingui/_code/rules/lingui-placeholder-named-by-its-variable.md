---
level: must
fact-type: artefact-has-artefact
about: {role: artefact, concept: catalogue-message}
with: []
tightens: messages-take-named-parameters
---

Every **value** of a **catalogue message** becomes a named placeholder, never a positional one. It is interpolated in the macro's template by a variable's **name**, or labelled by `ph()`.

## Why

Lingui turns any expression but a plain variable into a positional placeholder, which tells the translator nothing of the value it holds — ICU MessageFormat.

## Examples

```ts title="Avoid"
// src/features/orders/presentation/components/order-summary.messages.ts
export const describeOrderTotal = (order: OrderView) => msg`Total: ${formatMoney(order.total)}`;
```

```ts title="Prefer"
// src/features/orders/presentation/components/order-summary.messages.ts
export const describeOrderTotal = (total: string) => msg`Total: ${total}`;
```
