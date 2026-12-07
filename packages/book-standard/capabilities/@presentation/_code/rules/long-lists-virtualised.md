---
level: should
fact-type: artefact-has-measure
about:
  role: artefact
  concept: component
with: []
tightens: null
---

Every **component**'s list whose length the **product** does not bound renders only the rows in view and those near them, or is paged.

## Why

A list that mounts every row at once grows slower with every item, and a long one freezes the device.

## Examples

```pseudo title="Avoid"
List(
  items: transactions,
  renderItem: TransactionRow
)
```

```pseudo title="Prefer"
VirtualList(
  items: transactions,
  rowHeight: tokens.size.listRow,
  renderItem: TransactionRow
)
```
