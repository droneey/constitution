---
level: should
fact-type: artefact-reached-through-artefact
about:
  role: reached
  concept: prop
with: []
tightens: null
---

No **prop** travels through a **component** that neither reads it nor hands it to an **element**
or a **component** that reads it.
The part that needs it is taken as a **slot prop**, or a nearer **widget** loads the data itself,
never a **state store** the deep **component** reads to spare the **prop** its **path**.

## Why

A prop threaded through components that ignore it couples them all to it,
and a state store made to avoid the threading makes the state global,
shared by accident and kept after the screen that needed it.

## Examples

```pseudo title="Avoid"
component OrderHeader({ order, onCancel })
  return Row(Heading(order.number), OrderToolbar({ onCancel }))  # only passes it on

component OrderToolbar({ onCancel })
  return Row(OrderCancelButton({ onCancel }))

component OrderCancelButton({ onCancel })
  return Button(label: "Cancel order", onPress: onCancel)
```

```pseudo title="Prefer"
component OrderHeader({ order, actions })
  return Row(Heading(order.number), actions)

component OrderScreen({ order, onCancel })
  return OrderHeader({
    order,
    actions: Button(label: "Cancel order", onPress: onCancel)
  })
```
