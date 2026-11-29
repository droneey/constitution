---
level: should
fact-type: case-exercises-value
about: {role: case, concept: case}
with: []
tightens: null
---

Every **spec**'s edge **cases**, such as empty input, the **values** on and off each limit, Unicode, invalid input, a concurrent **call** and a lost connection, are chosen by risk and by the partitions of the input.

## Why

Bugs live at the boundaries, and cases picked without the partitions of the input pile up in its middle while the boundary that breaks goes untested — equivalence partitioning and boundary-value analysis.

## Examples

```pseudo title="Avoid"
suite "addToCart"  # a quantity from 1 to 99, tested only in its middle
  for each { quantity } in
    | 5  |
    | 10 |
    | 50 |

    test "should add the product when the quantity is {quantity}"
```

```pseudo title="Prefer"
suite "addToCart"
  test "should add the product when the cart is empty"

  for each { quantity } in
    | 1  |
    | 99 |

    test "should add the product when the quantity is {quantity}"

  for each { quantity } in
    | 0   |
    | 100 |

    test "should fail with InvalidQuantityError when the quantity is {quantity}"

  test "should keep the product name when it is Crème brûlée"
  test "should add both products when two calls add at once"
  test "should fail with StockUnavailableError when the stock is offline"
```
