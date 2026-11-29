---
level: should
fact-type: artefact-copies-artefact
about: {role: copy, concept: look-alike-copy}
with: []
tightens: null
---

**Look-alike copies** of **code** are joined only when they change together. Exempt: two copies of one piece of **knowledge**.

## Why

An abstraction drawn over code that only looks alike guesses an axis the copies cannot show, and is torn apart when the copies change apart.

## Examples

```pseudo title="Avoid"
function formatAddressLines(address, { isLabel })
  if isLabel then
    return [address.name,
      address.street, address.postcode]

  return [address.name, address.street]
```

```pseudo title="Prefer"
function formatShippingLabel(address)
  return [address.name,
    address.street, address.postcode]

function formatInvoiceHeader(address)
  return [address.name, address.street]
```
