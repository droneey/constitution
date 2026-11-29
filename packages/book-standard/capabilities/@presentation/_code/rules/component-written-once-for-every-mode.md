---
level: should
fact-type: code-makes-decision
about: {role: code, concept: component}
with: []
tightens: null
---

Every **component** is written once for every **theme mode**, never branching on the **theme mode** it is shown in.

## Why

A component written per theme mode doubles every style, and the one a change forgets ships broken.

## Examples

```pseudo title="Avoid"
component PriceTag({ amount })
  let color = theme.mode is Dark ? tokens.color.textOnDark : tokens.color.textOnLight

  return Text(formatMoney(amount), style: { color })
```

```pseudo title="Prefer"
component PriceTag({ amount })
  return Text(formatMoney(amount), style: { color: tokens.color.text.default })
```
