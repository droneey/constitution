---
level: should
fact-type: artefact-copies-artefact
about: {role: copy, concept: look-alike-copy}
with: []
tightens: null
---

**Look-alike copies** of **code** are joined only once there are at least ${parameter.copies-before-joining} of them. Exempt: two copies of one piece of **knowledge**.

## Why

Two cases cannot show the axis an abstraction should follow, so one drawn over them guesses it and is torn apart when a third case differs — the rule of three.

## Examples

```pseudo title="Avoid"
function formatNameLines(address)  # drawn over its first two callers
  return [address.name, address.street]

let labelLines = formatNameLines(order.address)
let headerLines = formatNameLines(invoice.address)
```

```pseudo title="Prefer"
let labelLines = [order.address.name, order.address.street]
let headerLines = [invoice.address.name, invoice.address.street]
```
