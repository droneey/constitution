---
level: must
fact-type: artefact-reached-through-artefact
about:
  role: reached
  concept: prop
with: []
tightens: null
---

No **prop** travels through a **component** that neither reads it nor hands it to an **element** or a **component** that reads it. Such a **prop** is replaced by composition, the part that needs it taken as a **slot prop**, or by a nearer **widget** that loads the data itself, never by a **state store** the deep **component** reads to spare the **prop** its **path**. A look that restyles a whole subtree is set once on the subtree's ancestor, never passed to each **component** in it as a **prop**. An optional **prop** no **call** site passes is deleted, its default written where it was read, save a **prop** of a **component** a **package** publishes to others. Exempt: what a **screen**'s **registration** gives it, which the **screen** hands to the **screen pieces** of its layout, and a look that restyles a whole subtree, which reaches it through the **platform**'s inheritance of styles or the **theme**'s own scope.

## Why

A prop threaded through components that ignore it couples them all to it, and a state store made to avoid the threading makes the state global, shared by accident and kept after the screen that needed it.

## Examples

```pseudo title="Avoid"
component OrderHeader({ order, onCancel })
  return Row(Heading(order.number), OrderToolbar({ onCancel }))  # only passes it on

component OrderToolbar({ onCancel })
  return Row(Button(label: "Cancel order", onPress: onCancel))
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
