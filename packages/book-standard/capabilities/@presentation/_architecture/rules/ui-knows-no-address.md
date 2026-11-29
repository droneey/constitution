---
level: should
fact-type: code-uses-value
about: {role: code, concept: component}
with: []
tightens: null
---

No **screen**, **widget** or **component** knows a **screen address** of the **program**.

## Why

A screen address known outside the root ties a screen, widget or component to the navigation's paths, so a change of a path reaches it.

## Examples

```pseudo title="Avoid"
component OrderRow({ order })
  return Row(
    Link(to: "/orders/" + order.id, label: order.number),
    Text(formatMoney(order.total))
  )
```

```pseudo title="Prefer"
component OrderRow({ order, renderOrderLink })
  return Row(
    renderOrderLink(order),
    Text(formatMoney(order.total))
  )
```
