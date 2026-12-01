---
level: must
fact-type: code-registers-code
about:
  role: registered
  concept: registration
with: []
tightens: null
---

Every **registration** in a **container** or with a **calling framework** is declared by the **composition root**. Every **container** holds only the **registrations** the root declares, and finds none by scanning, by **name** or by convention. Every **delivery unit** is registered with its **calling framework** by the root, for each **address**, **handler**, subscription or schedule the **program** answers, a subscription registered with the **dispatcher** included. No **delivery unit** is found by scanning the **code** that holds it, and none registers itself on import. Every **edge worker** receives from the **composition root** the **ports** it hands its **work** to.

## Why

A registration found by scanning, by name or on import is a choice no file states and a framework's guess, so no one place lists what the program is made of or what it answers — Humble Object and Seemann's Pure DI.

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
