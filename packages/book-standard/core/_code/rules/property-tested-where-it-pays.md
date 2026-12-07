---
level: should
fact-type: test-code-proves-artefact
about:
  role: proved
  concept: function
with: []
tightens: null
---

Every **checked constructor**, mapper that can be inverted, **transition function** and parser of **values** from outside has a **property case**. A parser's proves that on any input it returns a **value** or its declared **failure** and nothing else. Its **generator** is built on the **fixture**, so each draw is valid. Every input a **property case** has failed on is kept as a **case** of its own with that input fixed. Exempt: from the third sentence, the **generator** of a **case** about invalid input.

## Why

Cases written by hand miss the inputs no author thought of, and a generator with its own idea of a valid value spends its draws on input the unit refuses, and a failing input not kept comes back unseen once the draws fall elsewhere — property-based testing.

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
