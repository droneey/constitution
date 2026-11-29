---
level: must
fact-type: function-fails-with-failure
about: {role: failure, concept: failure}
with: []
tightens: null
---

Every **failure** of a **value**'s own check in a **parse** is reported as one of the **parse**'s problems. It is listed with the input's other problems, never thrown.

## Why

A failure that escapes the parse as the value's own error is missing from the problems its caller is shown, and reaches the caller as a throw where it expected a result.

It builds on `parse-failure-lists-every-problem`.

## Examples

```py title="Avoid"
def parse_sku(value: str) -> Sku:
    return Sku(value)
```

```py title="Prefer"
def parse_sku(value: str) -> Sku:
    try:
        return Sku(value)
    except InvalidSkuError as error:
        raise PydanticCustomError(error.code, "invalid SKU") from error
```
