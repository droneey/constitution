---
level: should
fact-type: artefact-copies-artefact
about:
  role: copy
  concept: look-alike-copy
with: []
tightens: null
---

**Look-alike copies** of **code** are joined only when they change together,
and once there are at least `${parameter.copies-before-joining}` of them.
Exempt: two copies of one piece of **knowledge**.

## Why

An abstraction drawn over code that only looks alike, or over two cases,
guesses an axis the copies cannot show,
and is torn apart when the copies change apart or a third case differs — the rule of three.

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
