---
level: must
fact-type: code-lies-in-code
about: {role: part, concept: annotation}
with: []
tightens: null
---

While its **code**'s `requires-python` floor is 3.14 or later, every **annotation** is written unquoted.

## Why

A quoted annotation, or the future import, turns annotations into strings that code reading them at run time, such as a parser or a framework's injection, cannot always resolve, while from 3.14 the language evaluates them lazily by itself.

## Examples

```py title="Avoid"
@dataclass(frozen=True, slots=True, kw_only=True)
class Order:
    id: OrderId
    lines: tuple["OrderLine", ...]  # quoted, though requires-python is >=3.14


@dataclass(frozen=True, slots=True, kw_only=True)
class OrderLine:
    product_id: ProductId
    quantity: int
```

```py title="Prefer"
@dataclass(frozen=True, slots=True, kw_only=True)
class Order:
    id: OrderId
    lines: tuple[OrderLine, ...]


@dataclass(frozen=True, slots=True, kw_only=True)
class OrderLine:
    product_id: ProductId
    quantity: int
```
