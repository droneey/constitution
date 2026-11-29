---
level: should
fact-type: code-performs-effect
about: {role: code, concept: case}
with: []
tightens: null
---

Every **case** of a **unit spec** stays in its **process**'s memory, and so finishes in milliseconds. It runs with no **output** and no real clock and reads no file, and a **case** that needs more belongs in an **integration spec**. Exempt: its **golden files** and **snapshots**, which it reads.

## Why

Slow unit specs stop being run on every change, and the bugs they would catch wait for a later, slower run.

## Examples

```pseudo title="Avoid"
test "should total the open invoices"
  # Arrange
  let invoices = readJson(
    "fixtures/invoices.json")
  let today = readTime()
  # Act
  let total = computeOpenTotal(invoices, today)

  # Assert
  print(total)
  assert total is 340
```

```pseudo title="Prefer"
test "should total the open invoices"
  # Arrange
  let invoices = [createInvoice()]
  let today = date("2026-03-01")
  # Act
  let total = computeOpenTotal(invoices, today)

  # Assert
  assert total is 340
```
