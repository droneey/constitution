---
level: should
fact-type: participant-reads-artefact
about: {role: artefact, concept: snapshot}
with: []
tightens: null
---

Every **snapshot** holds only what a reader can check by eye.

## Why

A snapshot nobody reads is accepted whatever it holds.

## Examples

```pseudo title="Avoid"
test "should export the invoice"
  # Arrange
  let invoice = createInvoice()
  # Act
  let file = exportInvoice(invoice)

  # Assert
  assert file matches snapshot  # 2,400 lines of escaped XML in one string
```

```pseudo title="Prefer"
test "should export the invoice"
  # Arrange
  let invoice = createInvoice()
  # Act
  let file = exportInvoice(invoice)

  # Assert
  assert file is readGolden("invoice.golden.xml")
```
