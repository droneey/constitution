---
level: must
fact-type: value-held-in-runtime-entity
about:
  role: holder
  concept: analytics-event
with: []
tightens: null
---

No **analytics event** carries **personal data** or content a **person** wrote, such as a name, an email, a phone number, an address, an account's **identifier** or a hash of any of them. Exempt: the analytics **library**'s own pseudonymous **identifier**, and an account's **identifier** that the **inventory** lists for analytics, sent once its **person** gave **processing consent**.

## Why

Analytics services are third parties, so personal data an event carries leaves the product's control, where no erasure the product makes reaches it, and an account's identifier joins each person's use there to the product's own records, a join only its listing and its person's processing consent let it make — data minimisation.

It builds on `personal-data-kept-out-of-output`.

## Examples

```pseudo title="Avoid"
# orders/presentation/bindings/commands/place-order
call analytics.send(orderPlaced({
  order_id: orderId,
  customer: hash(customer.email)  # a hash still names the person
}))
```

```pseudo title="Prefer"
# orders/presentation/bindings/commands/place-order
call analytics.send(orderPlaced({
  order_id: orderId,
  payment_method: input.paymentMethod
}))
```
