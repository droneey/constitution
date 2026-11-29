---
level: must
fact-type: artefact-lies-in-artefact
about: {role: container, concept: case}
with: []
tightens: null
---

Every **arrange step**, **act step** and **assert step** of a **case** appears in it once, in the order arrange, act, assert. Exempt: an **act step** or an **assert step** that a lifecycle **case** repeats for each transition, or an end-to-end **case** for each step of its scenario.

## Why

A step repeated or out of its place leaves its reader to work out which act the assertion is about and what was set up for it — Arrange–Act–Assert.

## Examples

```pseudo title="Avoid"
test "should refund a paid order"
  # Act
  let refund = refundFor(createOrder({ status: Paid }))
  # Arrange
  let expected = createRefund()

  # Assert
  assert refund is expected
```

```pseudo title="Prefer"
test "should refund a paid order"
  # Arrange
  let order = createOrder({ status: Paid })
  # Act
  let refund = refundFor(order)

  # Assert
  assert refund is createRefund()
```
