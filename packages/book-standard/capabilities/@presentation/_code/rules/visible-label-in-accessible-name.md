---
level: must
fact-type: text-contains-word
about: {role: text, concept: accessible-name}
with: []
tightens: null
---

Every **control**'s **accessible name** contains its visible label, word for word.

## Why

A person who speaks to the device says the words they see, and a name that differs from the label leaves their command unmatched — WCAG 2.2, Label in Name.

## Examples

```pseudo title="Avoid"
Button({
  accessibleName: "Submit the form",   # "Place order" spoken matches nothing
  onPress: placeOrder
}, "Place order")
```

```pseudo title="Prefer"
Button({
  accessibleName: "Place order of " + cart.itemCount + " items",
  onPress: placeOrder
}, "Place order")
```
