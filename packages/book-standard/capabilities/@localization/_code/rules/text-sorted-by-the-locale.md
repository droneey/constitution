---
level: should
fact-type: value-compared-by-value
about: {role: value, concept: value}
with: []
tightens: null
---

Every list of **text** **values** the **program** shows a **person** in order is sorted by the **active locale**'s collation, never by code point. Such **text** includes names, options and titles.

## Why

Sorting by code point puts `Ä` after `Z` and `é` after `z`, where no reader looks for them.

## Examples

```pseudo title="Avoid"
# customers/presentation/bindings/queries/list-customers
let names = customers.map(formatFullName).sort()  # by code point: "Ärzte" after "Zimmer"
```

```pseudo title="Prefer"
# customers/presentation/bindings/queries/list-customers
let names = customers.map(formatFullName).sort(createCollator(reader.locale).compare)
```

## Times
