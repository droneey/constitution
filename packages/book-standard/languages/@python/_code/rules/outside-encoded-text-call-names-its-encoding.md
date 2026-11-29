---
level: must
fact-type: call-carries-value
about: {role: call, concept: call}
with: []
tightens: null
---

Every **call** that opens or decodes **text** in an **outside format** that fixes another **encoding** names that **encoding**.

## Why

A call on such text that names no encoding reads it in the machine's locale, so the same file reads as different text on two machines.

## Examples

```py title="Avoid"
def read_bank_export(path: Path) -> str:
    return path.read_text()  # the bank fixes Windows-1252
```

```py title="Prefer"
def read_bank_export(path: Path) -> str:
    return path.read_text(encoding="cp1252")
```
