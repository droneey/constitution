---
level: must
fact-type: value-interpreted-under-ambient-value
about:
  role: value
  concept: value
with: []
tightens: null
---

Every number, date, **time**, amount
and list the **program** shows a **person** is formatted by the **active locale**.
Each formatter is handed that **locale**,
and every such **value** a **person** types is parsed by the same rules.
Every list of **text** **values** the **program** shows a **person** in order is sorted by the
**active locale**'s collation, never by code point.
The **active locale** is chosen from its **user**, never from their **network** **address**,
in this order: the **user**'s explicit choice, their account's **setting**,
the **platform**'s preferred languages, then the **product**'s default.

## Why

`1,000.50` and `1.000,50` are one number to different readers,
and the runtime's locale differs between the server, the device and a spec — CLDR and Intl.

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
