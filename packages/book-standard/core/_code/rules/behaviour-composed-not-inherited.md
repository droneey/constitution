---
level: should
fact-type: code-extends-code
about:
  role: extending
  concept: unit
with: []
tightens: null
---

Every **unit** shares **behaviour** by composing other **units**, never by inheriting an **implementation**. Exempt: a **class** the **language** or a **framework** requires to extend another, such as an **error** **type** or a **framework**'s base.

## Why

A child that inherits an implementation breaks when its parent's internals change, and the hierarchy resists every change it did not foresee — composition over inheritance.

## Examples

```pseudo title="Avoid"
class AuditedOrderRepository
  extends OrderRepository
  let log: AuditLog

  override function save(order)
    log.write(order.id)
    super.save(order)
```

```pseudo title="Prefer"
class AuditedOrderRepository
  let store: OrderRepository
  let log: AuditLog

  function save(order)
    log.write(order.id)
    store.save(order)
```
