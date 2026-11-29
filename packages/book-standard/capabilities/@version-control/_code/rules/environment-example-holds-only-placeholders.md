---
level: must
fact-type: value-written-in-artefact
about: {role: artefact, concept: file}
with: []
tightens: null
---

Every committed example of the **local environment file** holds only placeholders, never a real **value**.

## Why

A real value in the example becomes every machine's value, and a real secret there has leaked.

## Examples

```text title="Avoid"
# .env.example
ORDERS_DATABASE_URL=store://orders:s3cr3t@db.shop.example/orders
PAYMENTS_API_KEY=<the live key>
```

```text title="Prefer"
# .env.example
ORDERS_DATABASE_URL=replace-with-the-orders-database-url
PAYMENTS_API_KEY=replace-with-a-payments-test-key
```
