---
level: should
fact-type: test-code-proves-artefact
about:
  role: proved
  concept: format
with: []
tightens: null
---

Every generated **format** is compared with one **golden file** a reader can read,
never with a table of its wording.
Every **snapshot** holds only what a reader can check by eye.

## Why

An expected output nobody reads is accepted whatever it holds,
and a format pinned by a table of its wording is rewritten line by line
while no reader sees it whole — approval testing.

## Examples

```pseudo title="Avoid"
test "should export the invoice as CSV"
  # Arrange
  let invoice = createInvoice()
  # Act
  let lines = exportInvoiceCsv(invoice).lines()

  # Assert
  assert lines[0] is "number,date,net,tax"
  assert lines[1] is "INV-7,2026-03-01,100.00,20.00"
```

```pseudo title="Prefer"
test "should export the invoice as CSV"
  # Arrange
  let invoice = createInvoice()
  # Act
  let csv = exportInvoiceCsv(invoice)

  # Assert
  assert csv is readGolden("invoice.golden.csv")
```
