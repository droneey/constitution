---
level: should
fact-type: value-written-in-format
about: {role: value, concept: value}
with: []
tightens: null
---

Every **value** shown as a changing number is set in digits of one width. That holds for a number that changes in place, such as a timer, a counter or a total, and for a column of numbers to compare.

## Why

Digits of different widths make a changing number jitter, and a column of them misaligns the places a reader compares.

## Examples

```pseudo title="Avoid"
component CartTotal({ cart })
  return Text(formatMoney(computeTotal(cart)), font: tokens.font.heading)
```

```pseudo title="Prefer"
component CartTotal({ cart })
  return Text(formatMoney(computeTotal(cart)), font: tokens.font.heading, digits: Tabular)
```
