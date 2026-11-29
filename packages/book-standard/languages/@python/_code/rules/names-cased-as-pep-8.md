---
level: must
fact-type: name-written-in-case
about: {role: name, concept: name}
with: []
tightens: name-case-by-kind
---

Each kind of **name** takes its PEP 8 case. A **class**, a **type** alias, a **type** **parameter** and an **exception** are PascalCase; a **function**, a **method**, a variable and a **parameter** are snake_case; and a module-level **constant** and an **enumeration**'s **member** are UPPER_SNAKE_CASE.

## Why

Every Python reader and library follows these cases, so a name cased otherwise is taken for another kind, a class for a function or a constant for a variable, until its declaration is read — PEP 8.

## Examples

```py title="Avoid"
maxCartLines: Final = 100


@unique
class order_status(StrEnum):
    Draft = "draft"
    Paid = "paid"


def ComputeCartTotal(cartLines: Sequence[CartLine]) -> Decimal:
    return sum((line.subtotal for line in cartLines), Decimal(0))
```

```py title="Prefer"
MAX_CART_LINES: Final = 100


@unique
class OrderStatus(StrEnum):
    DRAFT = "draft"
    PAID = "paid"


def compute_cart_total(cart_lines: Sequence[CartLine]) -> Decimal:
    return sum((line.subtotal for line in cart_lines), Decimal(0))
```
