---
level: should
fact-type: artefact-lies-in-artefact
about:
  role: artefact
  concept: copy
with: []
tightens: null
---

All **copy** sits in a **messages file** beside the **unit** that shows it,
the **text** of a screen, a **subcommand**'s help and the wording of a report included.
Exempt: an **error**'s **debug text**; a **translation**.

## Why

Text written inside logic is reworded by editing that logic and reviewed as code,
while text apart from it changes alone and the checks of logic leave it out by its kind.

## Examples

```pseudo title="Avoid"
# orders/presentation/bindings/commands/cancel-order
function onCancelOrder(input, cancelOrder, context)
  await cancelOrder(input, context)

  showNotice(translate(message("Order cancelled."), context.locale))  # copy written inside logic
```

```pseudo title="Prefer"
# orders/presentation/bindings/commands/cancel-order.messages
let orderCancelled = "Order cancelled."

# orders/presentation/bindings/commands/cancel-order
function onCancelOrder(input, cancelOrder, context)
  await cancelOrder(input, context)

  showNotice(translate(messages.orderCancelled, context.locale))
```
