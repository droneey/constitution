---
level: must
fact-type: code-calls-code
about: {role: caller, concept: query}
with: []
tightens: null
---

Every **query** of a **composition module** calls only the **queries** of the **features** it composes and the **ports** of its **composition module**'s own **read side** through which it reads its own **saga**'s **state**.

## Why

A composition query that calls a command can change what it only meant to read — command–query responsibility segregation. A composition command calls the features' commands and the queries it needs, whose answers may lag.

## Examples

```pseudo title="Avoid"
# composition/accounts/application/use-cases/queries/get-balance.use-case
function createGetBalance({ listOrders, listRefunds, recordBalanceViewed })
  return function(input, context)
    call recordBalanceViewed({ customerId: input.customerId }, context)
    let orders = call listOrders({ customerId: input.customerId }, context)
    let refunds = call listRefunds({ customerId: input.customerId }, context)

    return Balance.create(orders, refunds)
```

```pseudo title="Prefer"
# composition/accounts/application/use-cases/queries/get-balance.use-case
function createGetBalance({ listOrders, listRefunds })
  return function(input, context)
    let orders = call listOrders({ customerId: input.customerId }, context)
    let refunds = call listRefunds({ customerId: input.customerId }, context)

    return Balance.create(orders, refunds)
```
