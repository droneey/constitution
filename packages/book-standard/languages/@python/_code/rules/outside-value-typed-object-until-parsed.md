---
level: must
fact-type: parse-parses-value
about: {role: from, concept: from-outside}
with: []
tightens: outside-value-untyped-until-parsed
---

Every **value from outside** the **program**, `json.loads`'s result included, is typed `object` until a **schema** parses it or `isinstance` and `in` checks narrow it.

## Why

A value from outside typed `Any`, or by a type nobody checked, is used unchecked and breaks on its first unexpected field far from where it entered, while the type checker refuses every use of an `object` value until a check narrows it — parse, don't validate.

## Examples

```py title="Avoid"
def parse_payment_event(body: bytes) -> PaymentEvent:
    payload = json.loads(body)  # Any, used unchecked
    return PaymentEvent(
        payment_id=PaymentId(payload["id"]),
        status=PaymentStatus(payload["status"]),
    )
```

```py title="Prefer"
_PAYMENT_EVENT: Final = TypeAdapter(PaymentEvent)


def parse_payment_event(body: bytes) -> PaymentEvent:
    payload: object = json.loads(body)
    return _PAYMENT_EVENT.validate_python(payload)
```
