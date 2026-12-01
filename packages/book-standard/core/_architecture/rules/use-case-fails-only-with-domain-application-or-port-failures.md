---
level: must
fact-type: function-fails-with-failure
about:
  role: function
  concept: use-case
with: []
tightens: null
---

Every **use case** fails only with an **expected failure** of three kinds. They are the **domain model**'s, when a **rule of the business** refused, a **predicate** that takes the **actor** among them; the **application layer**'s, when the **operation** cannot proceed or its input is invalid; and one a **port** it calls declares. Any other **failure** passes as a **defect**.

## Why

A failure of no named kind leaves its caller unable to tell a refusal from an operation that cannot proceed or from a fault of a system it called, so it answers each the same wrong way.

## Examples

```pseudo title="Avoid"
# orders/application/use-cases/commands/cancel-order.use-case
type CancelOrder = function(CancelOrderInput, CallContext)
  fails with SqlError, PaymentsNotFoundError
```

```pseudo title="Prefer"
# orders/application/use-cases/commands/cancel-order.use-case
import { OrderAlreadyShippedError } from "../../../domain/order/errors"
import { OrderNotFoundError } from "../../errors"
import { RefundRefusedError } from "../../contracts/payments.port"

type CancelOrder = function(CancelOrderInput, CallContext)
  fails with OrderAlreadyShippedError, OrderNotFoundError, RefundRefusedError
```
