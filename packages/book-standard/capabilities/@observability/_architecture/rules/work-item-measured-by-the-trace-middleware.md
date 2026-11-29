---
level: should
fact-type: occurrence-recorded-in-diagnostic
about: {role: occurrence, concept: work-item}
with: []
tightens: null
---

Every **work item**'s rate, **failures** and **duration** are recorded by the **trace middleware** alone. Exempt: a measure derived from the **work item**'s **span** outside the **program**, such as by its collector.

## Why

A measure each unit records for itself is recorded twice for one work item or not at all, and differs from one feature to the next, while the one middleware every work item passes records it once and alike for all.

## Examples

```pseudo title="Avoid"
# orders/presentation/bindings/commands/place-order
function onPlaceOrder(request, placeOrder, context)
  let started = clock.readMonotonic()

  await placeOrder(parsePlaceOrderInput(request.body), context)
  placeOrderDuration.record(clock.readMonotonic() - started)

  return accepted()
```

```pseudo title="Prefer"
# libs/trace-middleware/trace-work-item
let started = clock.readMonotonic()

try
  return await handle(request, { ...context, span })
finally
  workItemDuration.record(clock.readMonotonic() - started, { operation, outcome: span.outcome })
```
