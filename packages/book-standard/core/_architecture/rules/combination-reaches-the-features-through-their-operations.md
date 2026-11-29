---
level: must
fact-type: artefact-reached-through-artefact
about: {role: reacher, concept: use-case}
with: []
tightens: null
---

Every **use case** of a **combination** reaches each **feature** it combines only by calling that **feature**'s **operations**.

## Why

A combination that reads a feature's data around its operations ties composition to that feature's internals and skips the rules its operations keep.

## Examples

```pseudo title="Avoid"
# presentation/account-summary
function AccountSummary({ customerId, listOrders, listRefunds }, context)
  let orders = listOrders({ customerId }, context)
  let refunds = listRefunds({ customerId }, context)
  let balance = sum(orders.totals) - sum(refunds.amounts)

  return Summary(balance)
```

```pseudo title="Prefer"
# composition/accounts/application/use-cases/queries/get-balance.use-case
import ListOrders from "features/orders"
import ListRefunds from "features/refunds"

function createGetBalance({ listOrders: ListOrders, listRefunds: ListRefunds })
  return function(input, context)
    let orders = listOrders({ customerId: input.customerId }, context)
    let refunds = listRefunds({ customerId: input.customerId }, context)

    return balance(orders, refunds)

# composition/accounts/presentation/bindings/queries/show-balance
import parseGetBalanceInput from "../../../application/use-cases"

function showBalance(customerId, getBalance, context)
  return getBalance(parseGetBalanceInput({ customerId }), context)

# presentation/account-summary
function AccountSummary(balance)
  return Summary(balance)
```
