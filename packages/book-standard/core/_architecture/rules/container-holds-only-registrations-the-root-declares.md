---
level: must
fact-type: code-registers-code
about: {role: registered, concept: registration}
with: []
tightens: null
---

Every **container** holds only the **registrations** the **composition root** declares. It finds none by scanning, by **name** or by convention.

## Why

A registration found by scanning or by name is a choice no file states, and no one place lists what the program is made of — Humble Object and Seemann's Pure DI.

## Examples

```pseudo title="Avoid"
# root/orders
app.container.scan("features/**/infrastructure")
app.container.scan("features/**/application/use-cases")
```

```pseudo title="Prefer"
# root/orders
app.container.register(OrderRepositoryPort,
  function() createOrderRepository(database))
app.container.register(CancelOrder,
  function(c) createCancelOrder({ orderRepository: c.get(OrderRepositoryPort) }))
```
