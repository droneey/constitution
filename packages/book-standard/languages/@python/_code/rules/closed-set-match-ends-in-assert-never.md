---
level: must
fact-type: branch-covers-member
about: {role: branch, concept: branch}
with: []
tightens: closed-set-branched-exhaustively
---

Every **branch** over a **closed set**, whether a `match` or an `if` chain over an **enumeration**, a union of **classes** or a union of **literals**, ends in `assert_never(value)`, with no other default **branch**.

## Why

`assert_never` fails the type check wherever a member added to the set is not handled, and raises if one arrives at run time.

## Examples

```py title="Avoid"
def check_is_cancellable(order: Order) -> bool:
    match order:
        case DraftOrder() | PaidOrder():
            return True
        case _:
            return False
```

```py title="Prefer"
def check_is_cancellable(order: Order) -> bool:
    match order:
        case DraftOrder() | PaidOrder():
            return True
        case ShippedOrder():
            return False
        case _:
            assert_never(order)
```
