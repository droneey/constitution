---
level: must
fact-type: test-code-proves-artefact
about:
  role: proved
  concept: shared-format
with: []
tightens: null
---

Where a **shared format** has a **schema**,
everything the **program** writes in it is checked by a **spec** against that **schema**.

## Why

A writer that drifts from its schema is found by a reader in production instead of by a spec.

## Examples

```pseudo title="Avoid"
test "should write the order-placed event"
  # Arrange
  let order = createOrder({ id: "ord-7" })
  # Act
  let event = buildOrderPlacedEvent(order)

  # Assert
  assert event.orderId is "ord-7"
```

```pseudo title="Prefer"
test "should write the order-placed event its schema declares"
  # Arrange
  let order = createOrder({ id: "ord-7" })
  # Act
  let event = buildOrderPlacedEvent(order)

  # Assert
  assert orderPlacedSchema.accepts(event)
```
