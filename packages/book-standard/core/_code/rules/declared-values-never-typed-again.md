---
level: must
fact-type: artefact-copies-artefact
about: {role: original, concept: set}
with: []
tightens: null
---

Every **set** of **values** the **program** declares is declared once and taken from its **declaration**, never typed out again. Exempt: a **set** of the **values** of the **type** a **schema** produces, listed in that **schema** where it is checked against that **type**.

## Why

A restated set drifts from its source the first time a member is added to one, so a value one of them takes is rejected where the other is expected — a single source of truth.

## Examples

```pseudo title="Avoid"
# orders/domain/order/value-objects/order-status.value-object
enum OrderStatus { Draft, Paid, Shipped, Cancelled }

# orders/presentation/widgets/status-filter.widget
let statusOptions = ["draft", "paid", "shipped"]
```

```pseudo title="Prefer"
# orders/domain/order/value-objects/order-status.value-object
enum OrderStatus { Draft, Paid, Shipped, Cancelled }

# orders/presentation/widgets/status-filter.widget
let statusOptions = OrderStatus.members
```
