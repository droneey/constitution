---
level: should
fact-type: data-port-serves-value
about:
  role: port
  concept: aggregate-repository
with: []
tightens: null
---

Beside storing its **aggregate**, every **aggregate repository** answers only the **facts** the **aggregate**'s **commands** need, such as whether an email is taken or a slot is free.

## Why

A repository that also serves screens grows an operation for every list a screen shows and ties every command to the reads' store — the repository pattern.

## Examples

```pseudo title="Avoid"
# orders/application/contracts/order-repository.port
type OrderRepositoryPort = {
  find: function(OrderId, CallContext): Order or <absent>,
  listForCustomer: function(CustomerId, Page, CallContext): Order[],
  save: function(Order, OrderEvent[], CallContext)
}
```

```pseudo title="Prefer"
# orders/application/contracts/order-repository.port
type OrderRepositoryPort = {
  find: function(OrderId, CallContext): Order or <absent>,
  checkIsNumberTaken: function(OrderNumber, CallContext): Boolean,
  save: function(Order, OrderEvent[], CallContext)
}

# orders/application/contracts/order-queries.port
type OrderQueriesPort = {
  list: function(CustomerId, Page, CallContext): OrderListItem[]
}
```
