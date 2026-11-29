---
level: should
fact-type: code-offers-code
about: {role: offered, concept: function}
with: []
tightens: function-kind-spelled-on-its-type
---

Every **parse** of, **conversion** into and **derived value** of a **class** of the **program**'s own is spelled on that **class**. A **parse** or a **conversion** is a classmethod, and a **derived value** a property. One of a **type** that is no **class** of the **program**'s own, such as a `NewType`, is a snake_case **module** **function**. Exempt: a **parse** or a **conversion** from an **outside system**'s own **shape**, such as a response or a row, though the **text** of one **value**, such as an amount's, is no such **shape**; a rendering of the **value** for a **person**, such as its **text** in a **locale**; and a **conversion** between two **types** whose homes are barred from knowing each other.

## Why

A parse or a conversion kept apart from its class is not found where the standard library's readers look for an alternate constructor, and a derived value written as a method reads as an act. A type that is no class of the program's own takes no method, so its parse, its conversions and its derived values are module functions, named as every other function is.

## Examples

```py title="Avoid"
@dataclass(frozen=True, slots=True, kw_only=True)
class Money:
    amount: Decimal
    currency: Currency

    def convert_to_minor_units(self) -> int:
        return int(self.amount * 100)


def parse_money(text: str) -> Money:
    amount, currency = text.split(" ")
    return Money(amount=Decimal(amount), currency=Currency(currency))
```

```py title="Prefer"
@dataclass(frozen=True, slots=True, kw_only=True)
class Money:
    amount: Decimal
    currency: Currency

    @classmethod
    def parse(cls, text: str) -> Self:
        amount, currency = text.split(" ")
        return cls(amount=Decimal(amount), currency=Currency(currency))

    @property
    def minor_units(self) -> int:
        return int(self.amount * 100)
```

```py title="Avoid"
OrderId = NewType("OrderId", str)


class OrderIds:
    @staticmethod
    def parse(text: str) -> OrderId:
        return OrderId(text.strip())
```

```py title="Prefer"
OrderId = NewType("OrderId", str)


def parse_order_id(text: str) -> OrderId:
    return OrderId(text.strip())
```
