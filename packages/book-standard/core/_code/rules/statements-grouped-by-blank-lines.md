---
level: must
fact-type: code-lies-in-code
about: {role: whole, concept: body}
with: []
tightens: null
---

Every **body**'s steps are set apart by a blank line at each **blank-line place**, ${parameter.blank-line-places}. A blank line elsewhere is neither required nor forbidden.

## Why

A body without them is read line by line, its reader cannot see where one step ends and the next begins, and with the places left open every review argues over them.

## Examples

```pseudo title="Avoid"
function formatReceiptLines(order)
  let lines = [formatHeaderLine(order)]
  lines.append(formatItemLines(order))
  if order.hasDiscount then
    lines.append(formatDiscountLine(order))
  lines.append(formatTotalLine(order))
  return lines
```

```pseudo title="Prefer"
function formatReceiptLines(order)
  let lines = [formatHeaderLine(order)]
  lines.append(formatItemLines(order))

  if order.hasDiscount then
    lines.append(formatDiscountLine(order))

  lines.append(formatTotalLine(order))

  return lines
```
