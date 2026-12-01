---
level: must
fact-type: artefact-refers-to-artefact
about:
  role: referrer
  concept: port
with: []
tightens: null
---

No **port** knows a vendor, in its **names**, its **parameters**, its results or its **imports**. No **port** imports an **adapter**, another **feature** or another **port**'s internals.

## Why

A port that knows a vendor ties every implementation, and the layer that declares it, to that vendor — the dependency inversion principle.

## Examples

```pseudo title="Avoid"
# orders/application/contracts/payment.port
import { ProviderCharge } from "card-provider-sdk"

type PaymentPort = {
  charge: function(amount: Money, context: CallContext): ProviderCharge
}
```

```pseudo title="Prefer"
# orders/application/contracts/payment.port
import PaymentReference from "../../domain/payment/value-objects"

type PaymentPort = {
  charge: function(amount: Money, context: CallContext): PaymentReference
}
```
