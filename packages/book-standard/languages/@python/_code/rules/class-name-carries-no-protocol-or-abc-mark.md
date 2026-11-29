---
level: must
fact-type: name-contains-word
about: {role: name, concept: type-name}
with: []
tightens: type-name-undecorated
---

No **type name** of a **class** carries a **construct mark**. Such **marks** include an `I` prefix, a `Protocol`, `Interface`, `ABC` or `Type` suffix, and on a `Protocol` or an `ABC` an `Abstract` or `Base` prefix.

## Why

The mark repeats what the class's bases already show, lengthens the name at every use and turns false when the class stops being a `Protocol` or an `ABC`, while the standard library's own, as `Iterable` and `Mapping`, carry none.

## Examples

```py title="Avoid"
class IPaymentGateway(Protocol):
    async def charge(self, order_id: OrderId, amount: Money) -> PaymentId: ...


class OrderRepositoryProtocol(Protocol):
    async def get(self, order_id: OrderId) -> Order: ...
```

```py title="Prefer"
class PaymentGatewayPort(Protocol):
    async def charge(self, order_id: OrderId, amount: Money) -> PaymentId: ...


class OrderRepositoryPort(Protocol):
    async def get(self, order_id: OrderId) -> Order: ...
```
