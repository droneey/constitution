---
level: should
fact-type: case-exercises-value
about:
  role: case
  concept: case
with: []
tightens: null
---

Every behaviour an **outside system** the **program** reaches is documented to allow,
such as a repeat, a reordering, a **timeout** or a lost connection,
has a **case** that meets the **program** with it.
So does every limit a **boundary** sets on its input,
with a **case** on the limit and one just past it.

## Why

Code is written for the delivery its author expects,
so what the other side is allowed to do and rarely does, and the values at the edge of a limit,
are where it breaks unnoticed until production meets them —
equivalence partitioning and boundary-value analysis.

## Examples

```pseudo title="Avoid"
suite "onOrderPaid"  # the broker delivers at least once
  test "should add the points when the order is paid"
```

```pseudo title="Prefer"
suite "onOrderPaid"
  test "should add the points when the order is paid"
  test "should add the points once when the message is delivered twice"

suite "addToCart"  # a quantity from 1 to 99
  for each { quantity } in
    | 1  |
    | 99 |

    test "should add the product when the quantity is {quantity}"

  for each { quantity } in
    | 0   |
    | 100 |

    test "should fail with InvalidQuantityError when the quantity is {quantity}"
```
