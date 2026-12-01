---
level: must
fact-type: artefact-has-artefact
about:
  role: artefact
  concept: component
with: []
tightens: null
---

Every **component** follows the patterns of headless component libraries. Its **regions** are compound parts, its **value** is controlled or uncontrolled, the caller's attributes, **handlers** and reference pass through to its **element**, and its size is taken from its container, never the screen. Its **own variants** are declared in one typed map from **component variant** to style. Each part of a **compound** is reached only through its root, as a member of it, and the **compound** exports only its root and the **types** of its **props**. Where the **platform**'s own **elements** take a controlled **value**, its default and its change **handler** on one **element**, the **component** takes them on one too, never split over two. Where the caller and the **component primitive** set one attribute or style, the caller's wins.

## Why

A component that lays out data per region, can be driven one way only, swallows its element's attributes or sizes to the screen is forked or wrapped by every next caller — compound components and the open–closed principle.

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
