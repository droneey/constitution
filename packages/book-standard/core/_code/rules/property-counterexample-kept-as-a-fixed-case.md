---
level: should
fact-type: value-written-in-artefact
about: {role: value, concept: counterexample}
with: []
tightens: null
---

Every **counterexample** a **property case** finds is kept as a fixed **case**.

## Why

A counterexample not kept lets the input that broke the code come back unseen.

## Examples

```pseudo title="Avoid"
property "should return a Quantity or an InvalidQuantityError for any text"
  # Arrange
  given text from anyString()
  # Act
  let parsed = parseQuantity(text)

  # Assert
  assert parsed is Quantity or parsed is InvalidQuantityError
```

```pseudo title="Prefer"
property "should return a Quantity or an InvalidQuantityError for any text"
  # Arrange
  given text from anyString()
  # Act
  let parsed = parseQuantity(text)

  # Assert
  assert parsed is Quantity or parsed is InvalidQuantityError

test "should return InvalidQuantityError when the text is a full-width digit"
  # Act
  let parsed = parseQuantity("３")

  # Assert
  assert parsed is InvalidQuantityError({ reason: "not a digit" })
```
