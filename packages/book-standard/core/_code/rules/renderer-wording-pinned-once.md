---
level: should
fact-type: test-code-proves-artefact
about: {role: proved, concept: renderer}
with: []
tightens: null
---

Every **renderer**'s wording and layout are pinned once, by a **case** that compares its generated **output**.

## Why

Wording no case pins changes unseen, so the text its users read breaks while every case of meaning passes.

## Examples

```pseudo title="Avoid"
# the reminder's wording is checked by no case
test "should name the overdue invoice"
  # Arrange
  let invoice = createInvoice({ number: "INV-7" })
  # Act
  let reminder = composeReminder(invoice)

  # Assert
  assert reminder.invoiceNumber is "INV-7"
```

```pseudo title="Prefer"
test "should render the overdue reminder"
  # Arrange
  let reminder = createReminder({ invoiceNumber: "INV-7" })
  # Act
  let text = renderReminder(reminder)

  # Assert
  assert text is readGolden("overdue-reminder.golden.txt")
```
