---
level: must
fact-type: code-lies-in-artefact
about:
  role: code
  concept: combine
with: []
tightens: null
---

Every **combination** across **features** is an **operation** of a **composition module** from its first use.

## Why

A rule across features written in one screen is copied by every other interface that needs it and drifts between them. Showing or handing on several features' answers together combines nothing of the business.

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
