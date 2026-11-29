---
level: must
fact-type: artefact-imports-artefact
about: {role: importer, concept: composition-module}
with: []
tightens: null
---

Every **composition module** composes in itself what it needs of the **features**, never importing another. What two of them need is composed in each, or the two become one **module**.

## Why

A composition module that leans on another becomes a layer above it, and composition stops being one flat level any composition module can be read from alone.

## Examples

```pseudo title="Avoid"
# composition/refunds/application/use-cases/commands/refund-checkout.use-case
import { getCheckoutTotal } from "composition/checkout"
import { refundPayment } from "features/payments"
```

```pseudo title="Prefer"
# composition/refunds/application/use-cases/commands/refund-checkout.use-case
import { getOrder } from "features/orders"
import { refundPayment } from "features/payments"
```
