---
level: must
fact-type: value-interpreted-under-ambient-value
about: {role: value, concept: value}
with: []
tightens: null
---

Every number, date, **time**, amount and list the **program** shows a **person** is formatted by the **active locale**. Each formatter is handed that **locale**, never left to the runtime's.

## Why

`1,000.50` and `1.000,50` are one number to different readers, and the runtime's locale differs between the server, the user's device and a spec.

## Examples

```pseudo title="Avoid"
# orders/presentation/bindings/queries/show-order
function convertToOrderView(order, reader)
  return {
    weight: formatNumber(order.weightKg),  # the runtime's locale
    lines: formatList(order.lines.map(formatLineName))
  }
```

```pseudo title="Prefer"
# orders/presentation/bindings/queries/show-order
function convertToOrderView(order, reader)
  return {
    weight: formatNumber(order.weightKg, reader.locale),
    lines: formatList(order.lines.map(formatLineName), reader.locale)
  }
```
