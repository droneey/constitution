---
level: must
fact-type: code-delivers-event
about:
  role: event
  concept: analytics-event
with: []
tightens: null
---

Every **analytics event** the **code** sends follows its **tracking plan**. It is declared there with its text **parameters**' closed sets, sent once per **occurrence**, and never renamed or redefined once sent. Every outcome of each **critical scenario** of `PROJECT.md` has an **analytics event**: succeeded, abandoned, or blocked and why. It sends them through the one analytics port, each **analytics service** a sink behind it, an adapter of its own.

## Why

An event sent past the plan, twice, or under a changed name or meaning reads wrong in every report that counts it, and an outcome nobody tracks is a decision made without its data — the tracking plan.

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
