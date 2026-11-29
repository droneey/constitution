---
level: should
fact-type: code-lies-in-code
about: {role: whole, concept: spec}
with: []
tightens: null
---

Every **spec**, its setup and teardown included, and every **doctest** waits for a condition or advances a **fake** clock, never a **fixed delay**.

## Why

A fixed delay is too short on a slow machine, where the test then fails at random, and wasted on a fast one.

## Examples

```pseudo title="Avoid"
test "should expire an idle cart"
  # Arrange
  let clock = new SystemClockAdapter()
  let cart = createCart({ idleLimit: seconds(2) })

  sleep(seconds(3))

  # Act
  let hasExpired = checkHasExpired(cart, clock)

  # Assert
  assert hasExpired is true
```

```pseudo title="Prefer"
test "should expire an idle cart"
  # Arrange
  let clock = new ClockFake("10:00")
  let cart = createCart({ idleLimit: minutes(30) })

  clock.advance(minutes(31))

  # Act
  let hasExpired = checkHasExpired(cart, clock)

  # Assert
  assert hasExpired is true
```
