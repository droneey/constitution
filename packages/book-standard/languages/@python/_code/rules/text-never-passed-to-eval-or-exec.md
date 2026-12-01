---
level: must
fact-type: code-uses-value
about:
  role: value
  concept: string
with: []
tightens: null
---

No **text** is run as **code**. No **string** is passed to `eval`, `exec` or `compile`, and a **literal** read from **text** is parsed by `ast.literal_eval` or a parser of its **format**.

## Why

Text that reaches `eval` runs with the program's rights, whoever wrote it.

## Examples

```py title="Avoid"
def read_shipping_zones(text: str) -> object:
    return eval(text)
```

```py title="Prefer"
def read_shipping_zones(text: str) -> object:
    return ast.literal_eval(text)
```
