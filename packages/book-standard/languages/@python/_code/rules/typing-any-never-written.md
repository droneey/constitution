---
level: must
fact-type: value-has-type
about: {role: type, concept: type}
with: []
tightens: unchecked-type-never-used
---

No **type** is written `Any`, in an **annotation** or among **type** arguments, such as `dict[str, Any]`.

## Why

`Any` passes every check in both directions, so one unannotated parameter spreads unchecked values into every caller and callee.

## Examples

```py title="Avoid"
def build_receipt_payload(order: PaidOrder) -> dict[str, Any]:
    return {
        "order_id": order.id,
        "total": str(order.total),
        "line_count": len(order.lines),
    }
```

```py title="Prefer"
class ReceiptPayload(TypedDict):
    order_id: str
    total: str
    line_count: int


def build_receipt_payload(order: PaidOrder) -> ReceiptPayload:
    return {
        "order_id": order.id,
        "total": str(order.total),
        "line_count": len(order.lines),
    }
```
