---
level: must
fact-type: code-retries-occurrence
about:
  role: retried
  concept: lost-race
with: []
tightens: null
---

Every **command** that no **saga** calls and
that meets a **lost race** is retried only from its load,
deciding again on what is now stored and never saving again the **state** it decided on before.

## Why

A retry that saves again what it decided on stale data overwrites the change it lost to,
while one run from its load either decides afresh or, for a repeated start, changes nothing —
optimistic concurrency control.

## Examples

```pseudo title="Avoid"
# orders/application/use-cases/commands/add-line.use-case
function createAddLine({ orderRepository })
  return function(input, context)
    let order = await orderRepository.find(input.orderId, context)
    let added = addLine(order, input.line)

    await retryOn(LostRaceError, function()
      return orderRepository.save(added.order, [added.event], context))  # saves the stale decision again
```

```pseudo title="Prefer"
# orders/application/use-cases/commands/add-line.use-case
function createAddLine({ orderRepository })
  return function(input, context)
    await retryOn(LostRaceError, function()
      let order = await orderRepository.find(input.orderId, context)
      let added = addLine(order, input.line)

      return orderRepository.save(added.order, [added.event], context))
```
