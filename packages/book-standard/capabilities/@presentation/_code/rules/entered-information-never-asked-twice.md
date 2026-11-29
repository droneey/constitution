---
level: must
fact-type: participant-writes-artefact
about: {role: written, concept: information}
with: []
tightens: null
---

No **information** a **person** entered in a process is asked for again in it. It is filled in or offered for selection. Exempt: **information** that entering again is essential to, **information** that entering again secures, such as a new **password** confirmed, and **information** that is no longer valid.

## Why

A person who must type the same thing twice makes mistakes and gives up — WCAG 2.2, Redundant Entry.

## Examples

```pseudo title="Avoid"
component BillingStep({ order })
  return Stack(
    TextField(label: "Billing street", name: "street", purpose: StreetAddress),
    TextField(label: "Billing postal code", name: "postalCode", purpose: PostalCode)
  )
```

```pseudo title="Prefer"
component BillingStep({ order })
  let [isSameAsDelivery, setIsSameAsDelivery] = state(true)

  return Stack(
    Checkbox(
      label: "Bill to my delivery address",
      isChecked: isSameAsDelivery,
      onChange: setIsSameAsDelivery
    ),
    if not isSameAsDelivery then
      AddressFields(initialValue: order.deliveryAddress)
  )
```
