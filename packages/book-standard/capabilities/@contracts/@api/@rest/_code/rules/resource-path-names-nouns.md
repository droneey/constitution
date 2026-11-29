---
level: should
fact-type: value-holds-value
about: {role: whole, concept: path}
with: []
tightens: null
---

Every REST **path** names **REST resources**, never a verb. Exempt: an action no standard method expresses, which is a sub-resource or a custom method of its **REST resource**.

## Why

A verb in a path hides an operation that ignores what its method means, so no caller can tell from the method what the operation does.

## Examples

```text title="Avoid"
POST /v1/getOrder
POST /v1/createRefund
POST /v1/orders/ord-7/doCancel
```

```text title="Prefer"
GET  /v1/orders/ord-7
POST /v1/orders/ord-7/refunds
POST /v1/orders/ord-7:cancel
```
