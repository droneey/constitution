---
level: must
fact-type: code-retries-occurrence
about: {role: retried, concept: failure}
with: []
tightens: null
---

Every **failure** is retried at one level: by the **code** nearest the **call** or, where something else runs the **work** again within its own limit, such as a broker or a scheduler, by that **run** alone. No level above retries a **failure** whose **retries** are used up.

## Why

Retries stacked at several levels multiply each other's attempts, keeping a struggling system down.

## Examples

```pseudo title="Avoid"
# orders/application/use-cases/commands/pay-order.use-case
retry up to MAX_PAY_ATTEMPTS times, with backoff, on PaymentUnavailableError
  call payments.charge(order.total, { key: order.paymentKey }, context)

# payments/infrastructure/card-gateway/payment.adapter
retry up to MAX_CHARGE_ATTEMPTS times, with backoff, on transient failure
  call client.charge(convertToCharge(payment), context)
```

```pseudo title="Prefer"
# orders/application/use-cases/commands/pay-order.use-case
call payments.charge(order.total, { key: order.paymentKey }, context)

# payments/infrastructure/card-gateway/payment.adapter
retry up to MAX_CHARGE_ATTEMPTS times, with backoff, on transient failure
  call client.charge(convertToCharge(payment), context)
```
