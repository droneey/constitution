---
level: must
fact-type: value-derived-from-value
about: {role: derived, concept: value}
with: []
tightens: null
---

Every list item's `key` **value** comes from the item's identity, never its index.

## Why

An index key moves state to the wrong item when the list is reordered or filtered.

## Examples

```tsx title="Avoid"
<ul>
  {lines.map((line, index) => (
    <CartLineRow key={index} line={line} />
  ))}
</ul>
```

```tsx title="Prefer"
<ul>
  {lines.map((line) => (
    <CartLineRow key={line.id} line={line} />
  ))}
</ul>
```
