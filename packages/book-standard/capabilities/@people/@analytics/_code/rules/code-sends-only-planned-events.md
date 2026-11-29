---
level: must
fact-type: code-delivers-event
about: {role: event, concept: analytics-event}
with: []
tightens: null
---

Every **analytics event** the **code** sends is one the **tracking plan** declares.

## Why

A mistyped name sent past the plan lands in a row nobody reads, so the event it meant reads zero in every report.

## Examples

```pseudo title="Avoid"
# kernel/contracts/analytics.port
type AnalyticsPort = {
  send: function(name: String, parameters: Map<String, Value>)
}

# orders/presentation/bindings/commands/place-order
call analytics.send("order_placd", { order_id: orderId })  # in no plan
```

```pseudo title="Prefer"
# kernel/contracts/analytics.port
import AnalyticsEvent from "tracking-plan"

type AnalyticsPort = {
  send: function(event: AnalyticsEvent)
}

# orders/presentation/bindings/commands/place-order
call analytics.send(orderPlaced({ order_id: orderId }))
```
