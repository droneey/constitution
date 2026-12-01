---
level: must
fact-type: artefact-imports-artefact
about:
  role: importer
  concept: production-code
with: []
tightens: null
---

All **production code** imports only **production code**, never **test code**. No **production code** imports a **test entry**. Exempt: from the first sentence, a **test entry**.

## Why

A fake or a fixture in production code ships test behaviour to users, while one offered through a published entry of its own reaches only the tests that import it.

## Examples

```pseudo title="Avoid"
# src/root/payments
import createPaymentFake from
  "../__tests__/payment.fake"

let payments = createPaymentFake()
let payOrder = createPayOrder({ payments })
```

```pseudo title="Prefer"
# src/root/payments
import createCardPaymentAdapter from
  "../infrastructure/card-gateway"

let payments = createCardPaymentAdapter({ client: cardGatewayClient })
let payOrder = createPayOrder({ payments })
```
