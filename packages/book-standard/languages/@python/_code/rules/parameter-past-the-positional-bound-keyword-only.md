---
level: must
fact-type: function-takes-positional-parameter
about: {role: function, concept: function}
with: []
tightens: function-positional-parameters-bounded
---

Every **function** declares each **parameter** beyond its first ${parameter.max-positional-parameters} positional ones, a **method**'s `self` or `cls` not counted, after a bare `*`, as keyword-only. Exempt: a **function with a framework's signature**.

## Why

A fourth positional parameter is passed by its place, which a caller gets wrong unseen, while a keyword-only one is named at every call.

## Examples

```py title="Avoid"
def add_line(
    cart: Cart, product_id: ProductId, quantity: int, unit_price: Decimal
) -> Cart:
    line = CartLine(product_id=product_id, quantity=quantity, unit_price=unit_price)
    return replace(cart, lines=(*cart.lines, line))


add_line(cart, product_id, 2, Decimal("9.90"))
```

```py title="Prefer"
def add_line(
    cart: Cart, product_id: ProductId, quantity: int, *, unit_price: Decimal
) -> Cart:
    line = CartLine(product_id=product_id, quantity=quantity, unit_price=unit_price)
    return replace(cart, lines=(*cart.lines, line))


add_line(cart, product_id, 2, unit_price=Decimal("9.90"))
```
