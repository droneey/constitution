---
level: must
fact-type: value-interpreted-under-ambient-value
about:
  role: value
  concept: machine-text
with: []
tightens: null
---

All **machine text**, such as a number, a date, a key or an **identifier**, is formatted, parsed, compared and cased independently of the **locale** the **process** runs in.

## Why

The same code writes `1,5` for one user and `1.5` for another, or upper-cases `i` to `İ`, and the reader on the other side refuses or misreads it.

## Examples

```pseudo title="Avoid"
let amount = formatNumber(total)
let sku = upperCase(code)
# in the process's locale:
# "1,5" or "1.5", "İ" or "I"
```

```pseudo title="Prefer"
let amount = formatNumber(total,
  invariantLocale)
let sku = upperCase(code,
  invariantLocale)
```
