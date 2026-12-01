---
level: must
fact-type: activity-changes-artefact
about:
  role: activity
  concept: change
with: []
tightens: null
---

Every failing **check** is made to pass by a **change** that fixes its cause, never by one that changes an expectation in **test code**, skips or deletes a **case**, a **spec** or a **doctest**, adds a **suppression**, special-cases an input **test code** gives or loosens a **tool**'s **configuration**. A **setting** that turns a **lint rule** off because another **rule** forbids what it asks for names that **rule** beside it. Exempt: such a **change** that is the **task**, that another **rule** asks for or permits, or that a **person** consented to by **name**.

## Why

A check made green by weakening it reports a success that did not happen.

## Examples

```pseudo title="Avoid"
test "should add VAT to the total"
  # Arrange
  let cart = createCart({ netPrice: 100 })
  # Act
  let total = computeGrossTotal(cart)

  # Assert (was 120 before it failed)
  assert total is 100
```

```pseudo title="Prefer"
test "should add VAT to the total"
  # Arrange
  let cart = createCart({ netPrice: 100 })
  # Act
  let total = computeGrossTotal(cart)

  # Assert
  assert total is 120
```
