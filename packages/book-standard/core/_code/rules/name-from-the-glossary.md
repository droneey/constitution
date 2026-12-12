---
level: should
fact-type: name-contains-word
about:
  role: name
  concept: name
with: []
tightens: null
---

Every **name** of the business is the **glossary**'s **word**,
never its vendor's or its **store**'s.
An **operation** the business offers is named by the business's verb,
never by a **word** of building.

## Why

A name that differs from the word the business uses is translated at every request,
and the translation is where a request is misread,
while a vendor's or a store's word is renamed everywhere when they change.

## Examples

```pseudo title="Avoid"
type StripeCustomer = { id: CustomerId, email: Email }  # the business says "customer"
let orderRow = findOrder(orderId)
```

```pseudo title="Prefer"
type Customer = { id: CustomerId, email: Email }
let order = findOrder(orderId)
```

```pseudo title="Avoid"
function updateRecord(record)  # the business says "cancel an order"
  return record with { status: Cancelled }
```

```pseudo title="Prefer"
function cancel(order)
  return order with { status: Cancelled }
```
