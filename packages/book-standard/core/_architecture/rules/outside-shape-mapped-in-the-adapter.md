---
level: must
fact-type: code-maps-value
about:
  role: mapper
  concept: adapter
with: []
tightens: null
---

Every **adapter** maps its **outside system**'s **shapes** to its **port**'s, in both directions, a **wire model** with its spellings of **absence**, and no **wire model** travels **inward**.

## Why

A vendor's shape inside the domain model turns every change of the vendor into a change of the business rules — ports and adapters, and an anti-corruption layer.

## Examples

```pseudo title="Avoid"
# orders/infrastructure/database/order-repository.adapter
function find(orderId, context)
  let row = query(selectOrder, orderId, { signal: context.signal })

  return row  # total_cents and a note of "" or null go inward
```

```pseudo title="Prefer"
# orders/infrastructure/database/order-repository.adapter
function find(orderId, context)
  let row = query(selectOrder, orderId, { signal: context.signal })

  if row is <absent> then
    return <absent>

  return restore(parseOrderRow(row))

function parseOrderRow(row)
  let parsed = parse(OrderRow, row)

  return {
    id: OrderId.create(parsed.id),
    total: Money.convertFromCents(parsed.total_cents),
    note: parsed.note or <absent>
  }
```
