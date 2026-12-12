---
level: should
fact-type: artefact-has-artefact
about:
  role: artefact
  concept: component
with: []
tightens: null
---

Every **component** that renders an **element** passes the caller's attributes,
**handlers** and reference through to it,
the caller's winning where both set one attribute or style.
Its **value** can be controlled or uncontrolled, and its size is taken from its container,
never the screen.
A **component** in which more than one **region** carries the caller's content,
such a **region** is optional, or a **prop** takes content to place,
takes that content as composition, never as data it lays out itself.

## Why

A component that lays out data per region, can be driven one way only,
swallows its element's attributes or sizes to the screen is forked or wrapped by every next caller —
compound components and the open–closed principle.

## Examples

```pseudo title="Avoid"
OrderCard(
  title: order.number,
  subtitle: formatDate(order.placedOn),
  actions: [
    { label: "Track parcel", onPress: trackParcel },
    { label: "Order again", onPress: orderAgain }
  ]
)
```

```pseudo title="Prefer"
OrderCard.Root(
  OrderCard.Header(
    Heading(order.number),
    Text(formatDate(order.placedOn))
  ),
  OrderCard.Footer(
    Button(label: "Track parcel", onPress: trackParcel),
    Button(label: "Order again", onPress: orderAgain)
  )
)
```
