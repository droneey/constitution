---
level: must
fact-type: call-carries-value
about: {role: value, concept: outside-input}
with: []
tightens: outside-input-reaches-interpreters-as-parameters
---

No **outside input** reaches a query, markup or a log message through an f-string, `%` or `str.format`. It travels into a query or markup as the **interpreter**'s parameter, and into a log message as a field in `extra=` that the formatter encodes, never as a `%s` argument of the message. Exempt: **outside input** in a template **string** `t'…'` that the **interpreter**'s **library**, the logging **library** among them, renders, while the `requires-python` floor is 3.14 or later.

## Why

Text formatted into a query or markup becomes code, and input formatted into a log message can forge its lines, while a parameter, an encoded field or a template keeps the input apart from what the library escapes or binds.

## Examples

```py title="Avoid"
async def find_orders(connection: Connection, email: str) -> list[Record]:
    return await connection.fetch(
        f"SELECT id, total FROM orders WHERE email = '{email}'",
    )


def log_refused_coupon(code: str) -> None:
    _logger.warning("Coupon %s refused", code)
```

```py title="Prefer"
async def find_orders(connection: Connection, email: str) -> list[Record]:
    return await connection.fetch(
        "SELECT id, total FROM orders WHERE email = $1",
        email,
    )


def log_refused_coupon(code: str) -> None:
    _logger.warning("Coupon refused", extra={"coupon_code": code})
```
