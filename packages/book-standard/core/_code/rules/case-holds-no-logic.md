---
level: must
fact-type: code-lies-in-code
about: {role: whole, concept: case}
with: []
tightens: null
---

Every **case** is a straight line of **literal** steps, never logic. It has no **branch**, **loop** or conditional expression.

## Why

Logic in a case can be as wrong as the code it checks, and nothing checks the case.

## Examples

```pseudo title="Avoid"
test "should add tax to each line"
  # Arrange
  let invoice = createInvoice({
    lines: [createLine({ net: 100 })] })
  # Act
  let taxed = applyTax(invoice)

  # Assert
  for each line in taxed.lines
    assert line.gross is
      line.net * (1 + TAX_RATE)
```

```pseudo title="Prefer"
test "should add tax to each line"
  # Arrange
  let invoice = createInvoice({
    lines: [createLine({ net: 100 })] })
  # Act
  let taxed = applyTax(invoice)

  # Assert
  assert taxed.lines is [
    createLine({ net: 100, gross: 120 })]
```
