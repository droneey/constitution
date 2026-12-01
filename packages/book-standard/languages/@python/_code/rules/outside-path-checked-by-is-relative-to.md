---
level: must
fact-type: code-uses-value
about:
  role: value
  concept: path
with: []
tightens: outside-path-confined-to-its-root
---

When the **code** checks that a **path** built from **outside input** lies inside its root, it compares the two as `Path`s by `is_relative_to`, never as **strings**, such as by `str.startswith` or `os.path.commonprefix`.

## Why

A string is compared character by character, so `/srv/data-old` passes as inside `/srv/data`, while `is_relative_to` compares whole parts of the two paths.

## Examples

```py title="Avoid"
def resolve_invoice_file(name: str) -> Path:
    path = (_INVOICE_ROOT / name).resolve()
    if not str(path).startswith(str(_INVOICE_ROOT)):
        raise InvoicePathOutsideRootError(name)

    return path
```

```py title="Prefer"
def resolve_invoice_file(name: str) -> Path:
    path = (_INVOICE_ROOT / name).resolve()
    if not path.is_relative_to(_INVOICE_ROOT):
        raise InvoicePathOutsideRootError(name)

    return path
```
