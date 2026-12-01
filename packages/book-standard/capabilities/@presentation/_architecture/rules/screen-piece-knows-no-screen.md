---
level: should
fact-type: artefact-reaches-artefact
about:
  role: reacher
  concept: screen-piece
with: []
tightens: null
---

Every **screen piece** takes data and **event callbacks** and knows no **screen**, its own included.

## Why

A screen piece that knows its screen can be neither reused nor tested alone.

## Examples

```pseudo title="Avoid"
component OrderLines({ lines, screen })
  return List(lines.map(line => OrderLineRow({
    line,
    isEditable: screen is CheckoutScreen
  })))
```

```pseudo title="Prefer"
component OrderLines({ lines, isEditable, onRemoveLine })
  return List(lines.map(line => OrderLineRow({
    line,
    isEditable,
    onRemove: onRemoveLine
  })))
```
