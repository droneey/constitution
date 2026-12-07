---
level: must
fact-type: value-derived-from-value
about:
  role: origin
  concept: outside-input
with: []
tightens: null
---

All **outside input** is only the **text** a **pattern** matches or literal **text** escaped into the **pattern**, never its syntax.

## Why

A pattern whose syntax comes from outside input matches what its writer chose, or backtracks for as long as they like.

## Examples

```pseudo title="Avoid"
let matcher = Regex("^" + query.prefix + ".*$")
let products = catalogue.filter(product -> matcher.matches(product.name))
```

```pseudo title="Prefer"
let products = catalogue.filter(product -> product.name.startsWith(query.prefix))
```
