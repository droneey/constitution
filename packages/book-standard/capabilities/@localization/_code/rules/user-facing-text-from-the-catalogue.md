---
level: must
fact-type: artefact-lies-in-artefact
about: {role: artefact, concept: copy}
with: []
tightens: null
---

All **copy** comes from a **catalogue**. Exempt: an **error**'s **debug text**.

## Why

Text in code cannot be translated or reworded without a code change.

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
