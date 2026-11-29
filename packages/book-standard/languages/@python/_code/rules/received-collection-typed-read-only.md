---
level: should
fact-type: function-changes-runtime-entity
about: {role: changed, concept: collection}
with: []
tightens: value-immutable-by-default
---

Every **collection** that the **code** takes as a **parameter** or holds as a field and only reads is typed read-only, such as `Sequence`, `Mapping`, `AbstractSet` or `tuple`, never `list`, `dict` or `set`.

## Why

A collection typed `list` or `dict` lets the code that receives it sort it or add to it in place unseen, while a read-only type makes the type checker refuse every such change.

## Examples

```py title="Avoid"
def compute_order_total(lines: list[OrderLine]) -> Decimal:
    return sum((line.subtotal for line in lines), Decimal(0))
```

```py title="Prefer"
def compute_order_total(lines: Sequence[OrderLine]) -> Decimal:
    return sum((line.subtotal for line in lines), Decimal(0))
```
