---
level: must
fact-type: code-lies-in-code
about:
  role: whole
  concept: case
with: []
tightens: null
---

Every **case** is a straight line of **literal** arrange,
act and **assert steps** that proves one **intent**, never logic.
It asserts something of an outcome a caller observes.
Every **assertion** in it that compares two **values** compares them by strict equality,
and what it expects is a **literal**, or a **fixture**'s default with **literal** field **values**,
never a **value** the **code** its **spec** proves computes.
Exempt: from the second sentence,
an **assertion** of a **call** on a **fake** where the **call** itself is the **behaviour**;
from the third, a **property case**.

## Why

Logic in a case can be as wrong as the code it checks,
a case of several intents or with no assertion fails without saying what broke
or passes whatever the code does,
a loose equality or an assertion of calls lets behaviour change unseen,
and an expected value the code under test computes agrees with whatever that code does —
Arrange–Act–Assert.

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
