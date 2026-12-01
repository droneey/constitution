---
level: should
fact-type: artefact-reached-through-artefact
about:
  role: reacher
  concept: queries-port
with: []
tightens: null
---

Every **queries port** returns **aggregates**, **entities**, **value objects** and **read models**, and never loads anything through an **aggregate repository**.

## Why

A queries port that loads through a repository reaches the commands' store and its save, so the reads can no longer move to another store — command–query responsibility segregation.

## Examples

```pseudo title="Avoid"
# orders/infrastructure/database/order-queries.adapter
function createOrderQueries({ orderRepository })
  return {
    find: function(orderId, context)
      return orderRepository.find(orderId, context)
  }
```

```pseudo title="Prefer"
# orders/infrastructure/database/order-queries.adapter
function createOrderQueries(replica)
  return {
    find: function(orderId, context)
      let row = await replica.find(OrderSchema, orderId, { signal: context.signal })

      return row is <absent> ? <absent> : restore(parseOrderRow(row))
  }
```
