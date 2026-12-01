---
level: should
fact-type: test-code-proves-artefact
about:
  role: test-code
  concept: property-case
with: []
tightens: null
---

Every **property case** of a parser of **values** from outside proves that on any input it returns a **value** or its declared **failure** and nothing else.

## Why

Cases written by hand miss the inputs no author thought of, and a parser that on one of them returns anything but its value or its declared failure hands the caller what it cannot act on — property-based testing.

## Examples

```pseudo title="Avoid"
property "should parse any row"
  # Arrange
  given row from anyString()
  # Act
  let parsed = parseOrderRow(row)

  # Assert
  assert parsed is not <absent>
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
