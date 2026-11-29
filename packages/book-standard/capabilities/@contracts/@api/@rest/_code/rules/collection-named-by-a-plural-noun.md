---
level: should
fact-type: value-holds-value
about: {role: whole, concept: path}
with: []
tightens: null
---

Every REST collection's **path** is a plural noun, followed by an item's **identifier**.

## Why

A caller predicts every path from the nouns only when each collection is named alike, and a singular collection beside plural ones is guessed wrong.

## Examples

```text title="Avoid"
GET /v1/order/ord-7
GET /v1/customers/cus-1
GET /v1/invoice-list
```

```text title="Prefer"
GET /v1/orders/ord-7
GET /v1/customers/cus-1
GET /v1/invoices
```
