---
level: should
fact-type: test-code-proves-artefact
about:
  role: test-code
  concept: spec
with: []
tightens: null
---

Every **spec** proves **behaviour**, and **types**, **constants**, **schemas**, **entry files**, **generated files** and third-party **code** get none. Exempt: a **spec** of what a reader outside the **code** relies on that a **rule** of an active pack asks for, such as the table that pins a **set** of **constants**, a **type** **case** of an exported generic or conditional **type** of a **package** others import, a check that a committed generated **schema** matches a fresh generation, or a **boot spec**.

## Why

A spec of what does nothing proves nothing and breaks on every edit.

## Examples

```pseudo title="Avoid"
test "should allow twenty lines per order"
  # Act
  let limit = MAX_LINES_PER_ORDER

  # Assert
  assert limit is 20
```

```pseudo title="Prefer"
test "should refuse the order when it has more lines than allowed"
  # Arrange
  let lines = repeat(createOrderLine(), 21)
  # Act
  let failure = thrownBy(function() placeOrder({ lines }))

  # Assert
  assert failure is TooManyLinesError({ lineCount: 21 })
```
