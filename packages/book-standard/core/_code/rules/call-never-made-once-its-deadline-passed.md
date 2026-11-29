---
level: should
fact-type: occurrence-precedes-occurrence
about: {role: earlier, concept: call-across-a-process-boundary}
with: []
tightens: null
---

No **call across a process boundary** is made for **work** with a **deadline** while that **work** has no time left.

## Why

A call made once its work has no time left spends the other side's capacity on an answer nobody waits for — deadline propagation.

## Examples

```pseudo title="Avoid"
# payments/infrastructure/card-gateway/payment.adapter
function charge(payment, context)
  call client.charge(convertToCharge(payment), {
    timeout: computeRemaining(context.deadline),
  })
```

```pseudo title="Prefer"
# payments/infrastructure/card-gateway/payment.adapter
function charge(payment, context)
  if computeRemaining(context.deadline) <= 0 then
    throw new DeadlinePassedError({ operation: "charge" })

  call client.charge(convertToCharge(payment), {
    timeout: computeRemaining(context.deadline),
  })
```
