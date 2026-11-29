---
level: should
fact-type: code-calls-code
about: {role: caller, concept: generator}
with: []
tightens: null
---

Every **property case**'s **generator** is built on the **fixture**, so each draw is valid. Exempt: the **generator** of a **case** about invalid input.

## Why

A generator with its own idea of a valid value spends its draws on input the unit refuses.

## Examples

```pseudo title="Avoid"
property "should never refund more than was paid"
  # Arrange
  given order from anyRecord({ total: anyNumber(), status: anyString() })
  # Act
  let refund = refundFor(order)

  # Assert
  assert refund.total <= order.total
```

```pseudo title="Prefer"
property "should never refund more than was paid"
  # Arrange
  given total from generatePositiveMoney()
  let order = createOrder({ total, status: Paid })
  # Act
  let refund = refundFor(order)

  # Assert
  assert refund.total <= order.total
```
