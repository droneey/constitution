---
level: must
fact-type: artefact-lies-in-artefact
about: {role: container, concept: case}
with: []
tightens: null
---

Every **case** holds an **act step** and an **assert step**, and, while it arranges anything, an **arrange step**. A **case** that arranges nothing, such as one whose table row gives every input, holds no **arrange step**.

## Why

A case that misses a step leaves its reader to work out what was set up, what was done or what was proven, and an arrange step in a case that arranges nothing tells its reader something is set up where nothing is — Arrange–Act–Assert.

## Examples

```pseudo title="Avoid"
test "should refund a paid order"
  # Arrange
  let order = createOrder({ status: Paid })
  # Act
  refundFor(order)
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
