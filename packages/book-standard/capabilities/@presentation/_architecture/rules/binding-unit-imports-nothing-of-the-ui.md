---
level: must
fact-type: artefact-imports-artefact
about: {role: importer, concept: binding-unit}
with: []
tightens: null
---

No **binding unit** imports anything of the **interface**: no **screen**, **widget** or **component**, which import it.

## Why

A binding unit that imports the interface forms a cycle with it — the acyclic dependencies principle.

## Examples

```pseudo title="Avoid"
# orders/presentation/bindings/commands/cancel-order
import { showToast } from "shared/ui/toast"

function onCancelOrder(input, cancelOrder, context)
  cancelOrder(parseCancelOrderInput(input), context)
  showToast("Order cancelled")
```

```pseudo title="Prefer"
# orders/presentation/bindings/commands/cancel-order
function onCancelOrder(input, cancelOrder, context)
  return cancelOrder(parseCancelOrderInput(input), context)

# orders/presentation/widgets/orders-cancel-widget
import { showToast } from "shared/ui/toast"
import { onCancelOrder } from "../../bindings/commands/cancel-order"

component OrdersCancelWidget({ orderId })
  return Button(label: "Cancel order", onPress: function()
    onCancelOrder({ orderId })
    showToast("Order cancelled"))
```
