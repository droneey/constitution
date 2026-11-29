---
level: must
fact-type: artefact-lies-in-artefact
about: {role: artefact, concept: translation}
with: []
tightens: null
---

Every **translation** lives only in its **locale**'s **catalogue**, never in the **source catalogue** or in **code**.

## Why

A translation kept beside its source text mixes every language's wording into one file, and one kept in code cannot be changed by a translator.

## Examples

```pseudo title="Avoid"
# orders/presentation/bindings/commands/cancel-order.messages
let orderCancelled = {
  en: "Order cancelled.",
  uk: "Замовлення скасовано."
}
```

```pseudo title="Prefer"
# orders/presentation/bindings/commands/cancel-order.messages
let orderCancelled = "Order cancelled."

# locales/uk catalogue
orderCancelled = "Замовлення скасовано."
```
