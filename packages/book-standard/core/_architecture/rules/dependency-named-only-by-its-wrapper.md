---
level: should
fact-type: artefact-refers-to-artefact
about:
  role: referrer
  concept: code
with: []
tightens: null
---

No **code** outside the **folder module**
that wraps a **dependency** names what the **dependency** defines.
What it defines is its **types** and **shapes**, and the attributes,
variables and classes it reads or sets in markup and stylesheets.
The wrapping **folder module**'s **surface** shows none of them,
so no **code** that imports it reaches them either.
It holds for every **dependency** a **folder module** wraps, whether its names would be imported,
written by hand or matched in a stylesheet.
Exempt: a **folder module** made to hand on the **dependency**'s own interface,
such as restyled copies of its components, whose callers take that interface as theirs.

## Why

Code that names a wrapped dependency's types,
state attributes or class names is tied to it as surely as code that imports it,
so replacing or upgrading the dependency breaks code the wrapper was meant to shield,
far from the wrapper — information hiding (Parnas, 1972).

## Examples

```pseudo title="Avoid"
# libs/date-picker/index
export type { PickerProps as DatePickerProps } from "picker-kit"

# orders/presentation/delivery-form
let picker = DatePicker({ className: "pk-input", pkOpen: isOpen })
```

```pseudo title="Prefer"
# libs/date-picker/index
export type DatePickerProps = {
  value: Date,
  onChange: function(value: Date): void,
}

# orders/presentation/delivery-form
let picker = DatePicker({ value: deliveryDate, onChange: setDeliveryDate })
```
