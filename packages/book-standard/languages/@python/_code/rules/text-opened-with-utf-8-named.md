---
level: must
fact-type: call-carries-value
about: {role: call, concept: call}
with: []
tightens: encoding-named-wherever-a-call-takes-one
---

Every **call** that opens or decodes **text** names `encoding='utf-8'`. Such **calls** include `open`, `Path.open`, `Path.read_text`, `Path.write_text` and a `subprocess` **call** with `text=True`. Exempt: a **call** on **text** in an **outside format** that fixes another **encoding**.

## Why

Below Python 3.15 these calls default to the machine's locale, and from 3.15 a host's `PYTHONUTF8=0` brings it back, so the same file reads as different text on two machines.

## Examples

```py title="Avoid"
def read_price_list(path: Path) -> str:
    return path.read_text()
```

```py title="Prefer"
def read_price_list(path: Path) -> str:
    return path.read_text(encoding="utf-8")
```
