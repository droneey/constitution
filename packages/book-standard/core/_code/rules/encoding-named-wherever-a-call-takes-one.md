---
level: must
fact-type: call-carries-value
about: {role: call, concept: call}
with: []
tightens: null
---

Every **call** that reads or writes **text** and takes an **encoding** is given one, never left to the **platform**'s default. Exempt: a **call** on **text** in an **outside format** that fixes another **encoding**.

## Why

A default encoding differs between machines, so the same bytes read as different text in development and in production.

## Examples

```pseudo title="Avoid"
let invoices = readFile("invoices.csv")

writeFile("report.txt", report)
```

```pseudo title="Prefer"
let invoices = readFile("invoices.csv",
  Encoding.Utf8)

writeFile("report.txt", report,
  Encoding.Utf8)
```
