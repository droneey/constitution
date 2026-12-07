---
level: should
fact-type: test-code-proves-artefact
about:
  role: test-code
  concept: table-of-cases
with: []
tightens: null
---

The **variants** of every **behaviour** are one **table of cases**, each row naming its condition.

## Why

Variants spread over separate cases hide which conditions are covered, so the missing one goes unseen.

## Examples

```pseudo title="Avoid"
test "should charge 5 when it is light"
  # Arrange
  let parcel = createParcel({ weightKg: 1 })
  # Act
  let fee = computeShippingFee(parcel)

  # Assert
  assert fee is 5

test "should charge 15 when it is heavy"
  # Arrange
  let parcel = createParcel({ weightKg: 20 })
  # ...the same, with 15
```

```pseudo title="Prefer"
for each { when, weightKg, fee } in
  | it is light   | 1  | 5  |
  | it is medium  | 5  | 9  |
  | it is heavy   | 20 | 15 |

  test "should charge {fee} when {when}"
    # Arrange
    let parcel = createParcel({ weightKg })
    # Act
    let actual = computeShippingFee(parcel)

    # Assert
    assert actual is fee
```
