---
level: must
fact-type: artefact-carries-mark
about: {role: mark, concept: collection-suffix}
with: []
tightens: null
---

Every **collection suffix** ends only its **file**'s **name**, never the **name** of a **type** the **file** holds, as `OrderTypes` or `DateUtils` would. Exempt: a **collection suffix** that ends an **imposed name**.

## Why

A collection suffix in a type's name marks one thing with the kind of file that collects many, so its reader takes the type for the collection, or looks for the file's other members in it.

## Examples

```pseudo title="Avoid"
# orders/domain/order.types
type OrderTypes = { id: OrderId, lines: List<OrderLine> }

# shared/date.utils
object DateUtils
  function startOfMonth(date)
```

```pseudo title="Prefer"
# orders/domain/order.types
type Order = { id: OrderId, lines: List<OrderLine> }

# shared/date.utils
function startOfMonth(date)
```
