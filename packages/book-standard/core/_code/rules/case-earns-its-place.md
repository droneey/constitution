---
level: should
fact-type: case-catches-defect
about: {role: case, concept: case}
with: []
tightens: null
---

Every **case** earns its place by failing for a plausible bug no other **case** catches, and one that cannot fail, such as a check of what its own **arrange step** built, a check of a **library** or a duplicate, is deleted. Exempt: a row of the table that pins a **set** of **constants** a reader outside the **code** relies on.

## Why

A case that catches nothing costs reading, running and updating, and makes the specs look stronger than they are.

## Examples

```pseudo title="Avoid"
test "should create a paid order"
  # Arrange
  let order = createOrder({ status: Paid })
  # Act
  let status = order.status

  # Assert
  assert status is Paid
```

```pseudo title="Prefer"
test "should add tax to the net total"
  # Arrange
  let invoice = createInvoice({ net: 100 })
  # Act
  let total = computeGrossTotal(invoice)

  # Assert
  assert total is 120
```
