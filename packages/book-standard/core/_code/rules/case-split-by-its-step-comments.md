---
level: must
fact-type: artefact-lies-in-artefact
about: {role: container, concept: case}
with: []
tightens: null
---

Every **case** is split into the arrange, act and **assert steps** it holds, each opened by its **step comment**, ${parameter.step-comments}, on its own line. No **step comment** opens an empty step. Exempt: an **act step** or an **assert step** of a lifecycle **case**, which repeats them for each transition, or of an end-to-end **case**, which repeats them for each step of its scenario.

## Why

A case whose steps run together leaves its reader to work out what is set up, what is done and what is proven, and an empty step opened by its comment tells its reader something is set up, done or proven where nothing is — Arrange–Act–Assert.

## Examples

```pseudo title="Avoid"
test "should refund a paid order"
  let order = createOrder({ status: Paid })
  let refund = refundFor(order)
  assert refund is createRefund()
```

```pseudo title="Prefer"
test "should refund a paid order"
  # Arrange
  let order = createOrder({ status: Paid })
  # Act
  let refund = refundFor(order)

  # Assert
  assert refund is createRefund()
```

```pseudo title="Avoid"
for each { input, expected } in table
  test "should slugify {input}"
    # Arrange
    # Act
    let actual = slugify(input)

    # Assert
    assert actual is expected
```

```pseudo title="Prefer"
for each { input, expected } in table
  test "should slugify {input}"
    # Act
    let actual = slugify(input)

    # Assert
    assert actual is expected
```
