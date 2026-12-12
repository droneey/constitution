---
level: should
fact-type: case-exercises-value
about:
  role: value
  concept: stage
with: []
tightens: null
---

Every **value** that moves through **stages** is tested through every move,
to each of its final **stages**.
Each **case** that checks it through its **stages** walks one path from its first **stage** to a
final **stage**, asserting each step.

## Why

Each transition may pass alone while their sequence breaks,
and a case that starts midway or checks only its end misses the step that broke it.

## Examples

```pseudo title="Avoid"
test "should deliver a shipped order"
  # Arrange
  let shipped = createOrder({ status: Shipped })
  # Act
  let delivered = deliver(shipped)

  # Assert
  assert delivered.status is Delivered
```

```pseudo title="Prefer"
test "should take an order from draft to delivered"
  # Arrange
  let draft = createOrder({ id: "order-7", lines: [createLine()] })
  # Act
  let paid = pay(draft)

  # Assert
  assert paid is { ...draft, status: Paid }

  # Act
  let shipped = ship(paid, "TRACK-42")

  # Assert
  assert shipped is { ...paid, status: Shipped, tracking: "TRACK-42" }

  # Act
  let delivered = deliver(shipped)

  # Assert
  assert delivered is { ...shipped, status: Delivered }
```
