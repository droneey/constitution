---
level: must
fact-type: occurrence-changes-runtime-entity
about:
  role: changed
  concept: state
with: []
tightens: null
---

Every change of size or orientation keeps the **user**'s **state**.
It restyles what is shown and never swaps a tree that holds **state**,
so a part it hides keeps its data and the **user**'s input.

## Why

A tree swapped on a change of size erases what the user typed when they turn a device
or resize a window.

## Examples

```pseudo title="Avoid"
component CheckoutScreen()
  if readContainerSize().width >= tokens.breakpoint.lg then
    return Columns(AddressForm(), OrderSummary())

  return Stack(AddressForm(), OrderSummary())  # a turn remounts the form
```

```pseudo title="Prefer"
component CheckoutScreen()
  let layout = if readContainerSize().width >= tokens.breakpoint.lg then Side else Stacked

  return SplitLayout(
    layout: layout,
    AddressForm(),
    OrderSummary()
  )
```
