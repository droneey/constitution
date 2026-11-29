---
level: should
fact-type: value-written-in-artefact
about: {role: value, concept: expected-value}
with: []
tightens: null
---

Every **case**'s **expected value** is a **literal**, or a **fixture**'s default with **literal** field **values**, never computed by the **code** its **spec** proves. Exempt: the **expected value** of a **property case**, whose **assert step** states the **invariant** for every input it draws.

## Why

An expected value computed by the code under test agrees with whatever that code does.

## Examples

```pseudo title="Avoid"
test "should total the invoice lines"
  # Arrange
  let lines = [createLine({ net: 40 }), createLine({ net: 60 })]
  # Act
  let total = computeInvoiceTotal(lines)

  # Assert
  assert total is sum(lines, computeLineNet)
```

```pseudo title="Prefer"
test "should total the invoice lines"
  # Arrange
  let lines = [createLine({ net: 40 }), createLine({ net: 60 })]
  # Act
  let total = computeInvoiceTotal(lines)

  # Assert
  assert total is 100
```
