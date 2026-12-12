---
level: should
fact-type: code-calls-code
about:
  role: caller
  concept: unit
with: []
tightens: null
---

Every **unit** calls only the **units** it holds, creates, is handed or imports, never theirs,
and walks no chain into another **unit**'s internals.
Exempt: walking plain, immutable data.

## Why

A chain couples the caller to the whole path, so a change anywhere along it breaks the caller —
the law of Demeter.

## Examples

```pseudo title="Avoid"
# orders/application/use-cases/commands/check-out.use-case
function createCheckOut({ orderRepository })
  return function(input, context)
    let order = orderRepository.find(input.orderId, context)

    order.getCustomer()
      .getWallet()
      .withdraw(order.total)
```

```pseudo title="Prefer"
# orders/application/use-cases/commands/check-out.use-case
function createCheckOut({ orderRepository, payments })
  return function(input, context)
    let order = orderRepository.find(input.orderId, context)

    payments.charge(order.customerId,
      order.total, context)
```
