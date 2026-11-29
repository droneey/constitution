---
level: should
fact-type: signature-mentions-type
about: {role: signature, concept: signature}
with: []
tightens: null
---

No **use case**'s **signature** holds a **type** of a **framework**, a transport or a **store**.

## Why

A framework's type in a signature ties every caller and every spec to it, so a change of framework, transport or store reaches every operation — the dependency rule.

## Examples

```pseudo title="Avoid"
# orders/application/use-cases/queries/get-order.use-case
type GetOrder = function(GetOrderInput, CallContext): OrderRow
  fails with HttpError
```

```pseudo title="Prefer"
# orders/application/use-cases/queries/get-order.use-case
type GetOrder = function(GetOrderInput, CallContext): Order
  fails with OrderNotFoundError
```
