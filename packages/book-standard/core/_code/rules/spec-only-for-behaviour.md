---
level: should
fact-type: test-code-proves-artefact
about:
  role: test-code
  concept: spec
with: []
tightens: null
---

Every **spec** proves **behaviour** or what a reader outside the **code** relies on,
never a **type**, a **constant**, a **schema**,
an **entry file** or a **generated file** that only the **code** itself reads,
nor third-party **code**.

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
