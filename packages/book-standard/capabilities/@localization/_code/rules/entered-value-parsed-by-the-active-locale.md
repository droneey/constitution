---
level: must
fact-type: parse-parses-value
about: {role: from, concept: value}
with: []
tightens: null
---

Every **value** a **person** types as a number, a date or an amount is parsed by the **active locale**, by the same rules that **format** it.

## Why

A user in a locale that writes `1,5` otherwise enters fifteen, or nothing, where they meant one and a half.

## Examples

```pseudo title="Avoid"
# carts/presentation/bindings/commands/set-weight
let weightKg = parseNumber(form.weight)  # "1,5" read as 15 or refused
```

```pseudo title="Prefer"
# carts/presentation/bindings/commands/set-weight
let weightKg = parseNumber(form.weight, reader.locale)
```
