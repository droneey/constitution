---
level: must
fact-type: text-has-encoding
about: {role: text, concept: text}
with: []
tightens: null
---

All **text** the **program** reads or writes is UTF-8. Exempt: **text** in an **outside format** that fixes another **encoding**.

## Why

A default encoding differs between machines, so the same bytes read as different text in development and in production.

## Examples

```pseudo title="Avoid"
let invoices = readFile("invoices.csv",
  Encoding.Utf16)
```

```pseudo title="Prefer"
let invoices = readFile("invoices.csv",
  Encoding.Utf8)
```
