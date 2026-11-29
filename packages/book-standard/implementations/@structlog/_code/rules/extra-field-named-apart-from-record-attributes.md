---
level: must
fact-type: artefact-has-name
about: {role: name, concept: name}
with: []
tightens: null
---

Every field passed in `extra` takes a **name** no `LogRecord` attribute holds, such as `name`, `message` or `args`.

## Why

`logging` raises `KeyError` at the call for a field named like a `LogRecord` attribute, so the code that logs fails with it.

## Examples

```py title="Avoid"
logger.info("product added", extra={"name": product.name, "args": cart_line.quantity})
```

```py title="Prefer"
logger.info("product added", extra={"product_name": product.name, "quantity": cart_line.quantity})
```
