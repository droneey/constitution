---
level: should
fact-type: test-code-proves-artefact
about: {role: proved, concept: function}
with: []
tightens: null
---

Every **checked constructor**, mapper that can be inverted, **transition function** and parser of **values** from outside has a **property case**.

## Why

Cases written by hand miss the inputs no author thought of — property-based testing.

## Examples

```pseudo title="Avoid"
test "should parse a row of three fields"
  # Act
  let parsed = parseOrderRow("order-7,mug,2")

  # Assert
  assert parsed.quantity is 2
```

```pseudo title="Prefer"
property "should return an Order or an InvalidRowError for any row"
  # Arrange
  given row from anyString()
  # Act
  let parsed = parseOrderRow(row)

  # Assert
  assert parsed is Order or parsed is InvalidRowError
```
