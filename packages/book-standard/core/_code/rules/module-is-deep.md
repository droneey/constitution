---
level: should
fact-type: code-offers-code
about:
  role: offerer
  concept: module
with: []
tightens: null
---

Every **module** offers little and hides much: few **operations**,
each doing much its callers need not know.

## Why

A shallow module makes its callers learn nearly as much as the work behind it — information hiding.

## Examples

```pseudo title="Avoid"
let file = invoices.open(path)
let header = invoices.readHeader(file)
let lines = invoices.readLines(file)

invoices.close(file)
```

```pseudo title="Prefer"
let invoice = invoices.read(path)
```
