---
level: must
fact-type: signature-mentions-type
about: {role: signature, concept: signature}
with: []
tightens: null
---

Every **port**'s **signature**, its **parameters** and its results, mentions only the **program**'s own **types**: the **domain model**'s and the **kernel**'s **types**, the **read models** declared beside the **ports** that return them, and **values** of the **standard library** that hold no **effect**.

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
