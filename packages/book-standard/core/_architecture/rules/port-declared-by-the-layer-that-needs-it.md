---
level: should
fact-type: code-lies-in-artefact
about:
  role: code
  concept: port
with: []
tightens: null
---

Every **port** is declared by the **inner layer** that needs it.
It is implemented by a **layer** outer to it.
It speaks the **words** of that **inner layer** and is worded by its need,
never as a general **contract** of what implements it.
Exempt: a **port of a binding unit's own concern**, since no **presentation** declares a **port**,
and the **event port**, which every **feature** hands its **events** through,
both of which the **kernel**'s `${parameter.contract}/` declares.

## Why

A port declared by its implementation binds the business rules to that vendor or engine,
so replacing it reaches into them — the dependency inversion principle.

## Examples

```pseudo title="Avoid"
# orders/infrastructure/payment-provider/payment-provider.port
type PaymentProviderPort = {
  createCharge: function(request: ChargeRequest, context: CallContext): ChargeResponse
}

# orders/application/use-cases/commands/pay-order.use-case
import { PaymentProviderPort } from "../../../infrastructure/payment-provider"
```

```pseudo title="Prefer"
# orders/application/contracts/payment.port
type PaymentPort = {
  charge: function(amount: Money, context: CallContext): PaymentReference
}

# orders/infrastructure/payment-provider/payment.adapter
import { PaymentPort } from "../../application/contracts"

function createPaymentAdapter({ client }): PaymentPort
  ...
```
