---
level: should
fact-type: code-extends-code
about:
  role: extending
  concept: port
with: []
tightens: null
---

Every **port** extends `typing.Protocol` and holds no **implementation**, so an **adapter** conforms to it by its **shape**.

## Why

A port that holds code ties every adapter to it, and one that is a class to inherit lets an adapter reach into what it was meant only to meet — the dependency inversion principle.

## Examples

```py title="Avoid"
# src/shop/features/orders/application/contracts/payment_gateway_port.py
class PaymentGatewayPort(ABC):
    @abstractmethod
    async def charge(self, order_id: OrderId, amount: Money) -> PaymentId: ...
```

```py title="Prefer"
# src/shop/features/orders/application/contracts/payment_gateway_port.py
class PaymentGatewayPort(Protocol):
    async def charge(self, order_id: OrderId, amount: Money) -> PaymentId: ...
```
