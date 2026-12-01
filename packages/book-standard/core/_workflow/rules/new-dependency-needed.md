---
level: should
fact-type: artefact-justified-by-need
about:
  role: artefact
  concept: dependency
with: []
tightens: null
---

Every new **dependency**, an **extension of an agent** included, has a **reason** it cannot be a few lines of the project's own.

## Why

A dependency added for what a few lines would do brings its own updates, vulnerabilities and licence for nothing the project needed.

## Examples

```pseudo title="Avoid"
import padStart from "left-pad-plus"

let invoiceNumber = padStart(toText(sequence), INVOICE_NUMBER_DIGITS, "0")
```

```pseudo title="Prefer"
let invoiceNumber = toText(sequence).padStart(INVOICE_NUMBER_DIGITS, "0")
```
