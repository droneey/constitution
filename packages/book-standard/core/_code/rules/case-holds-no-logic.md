---
level: must
fact-type: code-lies-in-code
about:
  role: whole
  concept: case
with: []
tightens: null
---

Every **case** is a straight line of **literal** arrange, act and **assert steps** that proves one **intent**, never logic. It asserts something, by strict equality, of an outcome a caller observes. Each step opens with its **step comment**, ${parameter.step-comments}, on its own line, and no **step comment** opens an empty step. The **variants** of a **behaviour** are one **table of cases**, each row naming its condition. It sets in a **fixture** only the fields its condition is about. Every **fixture** it calls builds a **valid value** by default. Exempt: from the second sentence, an **assertion** that compares no two **values**, such as a **property case**'s **invariant** or a **parse**'s rejection, and an **assertion** of a **call** on a **fake** where the **call** itself is the **behaviour**; from the third, an **act step** or an **assert step** of a lifecycle **case**, repeated for each transition, or of an end-to-end **case**, repeated for each step of its scenario.

## Why

Logic in a case can be as wrong as the code it checks, a case of several intents or with no assertion fails without saying what broke or passes whatever the code does, a loose equality or an assertion of calls lets behaviour change unseen, steps that run together leave the reader to work out what is proven, variants spread over cases hide the missing condition, and a case that sets every field, as a fixture with no valid default makes it, hides the one it is about among the rest — Arrange–Act–Assert.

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
