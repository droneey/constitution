---
level: should
fact-type: artefact-has-artefact
about: {role: artefact, concept: component}
with: []
tightens: null
---

Every **component** with **regions** is a **compound**: a root with named parts, each taking the caller's content as composition, never as data the **component** lays out itself. A **component** has **regions** when more than one of its parts carries the caller's content, when such a part is optional, or when it takes a **slot prop**, and composition is **children**, a named part or a **slot prop**. Exempt: a leaf with a small, stable content, which stays a leaf.

## Why

A component that lays out data handed in for each region grows a parameter and a branch for every new need, while a compound takes the need as composition — compound components.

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
