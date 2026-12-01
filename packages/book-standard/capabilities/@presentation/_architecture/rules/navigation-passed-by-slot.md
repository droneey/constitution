---
level: must
fact-type: artefact-reached-through-artefact
about:
  role: through
  concept: prop
with: []
tightens: null
---

All navigation reaches the **interface** as **props**. A **screen**, a **widget** or a **component** takes its parameters as **values**, its **links** as **slot props** that render them, and its transitions and every other action as **event callbacks**; the **screen**'s **registration** hands them to the **screen**, which passes them on.

## Why

Navigation reached any other way ties the screen, widget or component to the router, and a link turned into a press handler can no longer be opened, shared or announced as a link.

## Examples

```pseudo title="Avoid"
component OrderRow({ order, onOpen })
  return Row(
    Button(label: order.number, onPress: function() onOpen(order.id)),  # a link that cannot be opened in a new tab
    Text(formatMoney(order.total))
  )
```

```pseudo title="Prefer"
component OrderRow({ order, renderOrderLink })
  return Row(
    renderOrderLink(order),
    Text(formatMoney(order.total))
  )

# root/routes
OrdersScreen({
  renderOrderLink: function(order) Link(to: "/orders/" + order.id, label: order.number)
})
```
