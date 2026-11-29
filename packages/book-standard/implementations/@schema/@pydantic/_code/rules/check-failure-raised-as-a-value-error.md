---
level: must
fact-type: function-fails-with-failure
about: {role: failure, concept: failure}
with: []
tightens: check-failure-reported-as-a-parse-problem
---

Every **failure** of a **value**'s own check inside a **pydantic model** is raised again as a `ValueError` or a `PydanticCustomError`.

## Why

Pydantic lists only a `ValueError`, an `AssertionError` or a `PydanticCustomError` in its `ValidationError`, so a value's own error raised as it is escapes the parse unlisted.

## Examples

```py title="Avoid"
def parse_refund_amount(value: str) -> RefundAmount:
    return RefundAmount.parse(value)
```

```py title="Prefer"
def parse_refund_amount(value: str) -> RefundAmount:
    try:
        return RefundAmount.parse(value)
    except InvalidRefundAmountError as error:
        raise ValueError(error.code) from error
```
