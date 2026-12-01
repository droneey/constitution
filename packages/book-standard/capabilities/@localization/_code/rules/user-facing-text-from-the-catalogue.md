---
level: must
fact-type: artefact-lies-in-artefact
about:
  role: artefact
  concept: copy
with: []
tightens: null
---

All **copy** comes from a **catalogue** of ICU MessageFormat **catalogue messages**, never built in **code**. The **text** a **dependency** the **program** renders words itself comes from the **catalogue** too. Each sentence is whole in one message, its plural, ordinal and select variants chosen inside it by the **locale**'s CLDR rules. All **copy** sits in a **messages file** beside the **unit** that shows it, the **text** of a screen, a **subcommand**'s help and the wording of a report included. Every **program** with a **catalogue** offers a pseudo-locale in development, accented and longer than its **source** and optionally right to left. Every **value** a **catalogue message** takes is a named **message parameter**, never a positional one. The **check** fails on every apostrophe that escapes a **message parameter**, in every **locale**'s **catalogue**. Exempt: an **error**'s **debug text**; from the fourth sentence, a **translation**.

## Why

Text in code cannot be translated or reworded without a code change, and a sentence joined or varied in code carries the source language's grammar into every other — ICU MessageFormat and CLDR's plural rules.

## Examples

```pseudo title="Avoid"
# orders/presentation/bindings/commands/cancel-order
function onCancelOrder(input, cancelOrder, context)
  await cancelOrder(input, context)

  showNotice("Order cancelled.")
```

```pseudo title="Prefer"
# orders/presentation/bindings/commands/cancel-order
function onCancelOrder(input, cancelOrder, context)
  await cancelOrder(input, context)

  showNotice(translate(messages.orderCancelled, context.locale))
```
