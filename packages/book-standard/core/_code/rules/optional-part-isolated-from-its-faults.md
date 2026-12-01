---
level: must
fact-type: failure-handled-by-code
about:
  role: failure
  concept: failure
with: []
tightens: null
---

Every **failure** inside an **optional part** is contained where that part is called, and the **operation** that called the part goes on. Every **failure** contained there is logged there, or reported there to the **unit** that logs it.

## Why

A fault in a part the user can do without otherwise takes down the action it serves.

## Examples

```pseudo title="Avoid"
# composition/checkout/presentation/bindings/commands/check-out
function onCheckOut(input, { checkOut, analytics }, context)
  call checkOut(input, context)
  call analytics.send("purchase_completed", { order_id: input.orderId })
# an analytics fault fails checkout
```

```pseudo title="Prefer"
# composition/checkout/presentation/bindings/commands/check-out
function onCheckOut(input, { checkOut, analytics }, context)
  call checkOut(input, context)

  try
    call analytics.send("purchase_completed", { order_id: input.orderId })
  catch error
    reportFault(error)
```
