---
level: must
fact-type: value-holds-value
about:
  role: whole
  concept: message
with:
- people
tightens: null
---

Every **message** carries only the **personal data** its **message consumers** need. They reach the rest by an **identifier**.

## Why

Every message consumer, dead letter and replay holds a copy of what a message carries, so a field no message consumer needs spreads the data to places that never needed it — data minimisation.

## Examples

```text title="Avoid"
com.shop.orders.order-paid.v1
{
  "orderId": "ord-7",
  "customerId": "cus-1",
  "customerName": "Ann Lee",
  "customerEmail": "ann@example.com",
  "deliveryAddress": "12 Lypova St, Lviv",
  "amount": "48.00"
}
```

```text title="Prefer"
com.shop.orders.order-paid.v1
{
  "orderId": "ord-7",
  "customerId": "cus-1",
  "amount": "48.00"
}
```
