---
level: must
fact-type: artefact-reached-through-artefact
about:
  role: reached
  concept: complex-pattern
with: []
tightens: null
---

Every **complex pattern** follows the **platform**'s keyboard and focus conventions.
Such conventions include focus that moves into a modal **overlay**,
stays in it while it is open and returns to what opened it;
an **overlay** that is not modal letting focus leave or closing when it does;
and a tooltip and a combobox's list that never take focus.

## Why

A pattern that breaks these conventions leaves a keyboard or screen-reader user unable to enter,
leave or move through a dialog or a menu, however carefully the program composes it.

## Examples

```pseudo title="Avoid"
Dialog({
  isModal: true,
  isOpen,
  onClose: closeAddress,
  shouldReturnFocus: false   # focus lands at the top of the page on close
}, AddressForm({ onSave: saveAddress }))
```

```pseudo title="Prefer"
Dialog({
  isModal: true,
  isOpen,
  onClose: closeAddress
}, AddressForm({ onSave: saveAddress }))
```
