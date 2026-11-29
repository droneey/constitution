---
level: should
fact-type: value-has-type
about: {role: value, concept: path}
with: []
tightens: null
---

Every file-system **path** is a `pathlib.Path`. It is joined with `/` and read through its **methods**, never a **string** built with `os.path`.

## Why

One object joins, resolves and reads a path, where a string path is joined by hand and a separator or a `..` slips through.

## Examples

```py title="Avoid"
def build_invoice_path(archive_root: str, invoice_id: InvoiceId) -> str:
    return os.path.join(archive_root, "invoices", f"{invoice_id}.pdf")
```

```py title="Prefer"
def build_invoice_path(archive_root: Path, invoice_id: InvoiceId) -> Path:
    return archive_root / "invoices" / f"{invoice_id}.pdf"
```
