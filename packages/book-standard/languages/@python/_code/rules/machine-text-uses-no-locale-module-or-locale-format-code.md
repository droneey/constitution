---
level: must
fact-type: value-interpreted-under-ambient-value
about: {role: value, concept: machine-text}
with: []
tightens: machine-text-independent-of-the-locale
---

No **machine text** is formatted or parsed by the `locale` **module**, `'{:n}'` or a `strftime` or `strptime` directive that reads the **locale**. Such directives include `%a`, `%A`, `%b`, `%B`, `%c`, `%p`, `%x` and `%X`.

## Why

These forms read the locale of the process, so the same value is written differently on each machine.

## Examples

```py title="Avoid"
def format_invoice_file_name(issued_on: date, number: int) -> str:
    return f"invoice-{issued_on:%d-%b-%Y}-{number:n}.pdf"
```

```py title="Prefer"
def format_invoice_file_name(issued_on: date, number: int) -> str:
    return f"invoice-{issued_on.isoformat()}-{number}.pdf"
```
