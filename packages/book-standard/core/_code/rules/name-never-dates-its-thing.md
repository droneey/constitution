---
level: should
fact-type: name-contains-word
about:
  role: name
  concept: name
with: []
tightens: null
---

Every **name** says what its thing is, never when or how its **code** was written: it holds no **dating word** other than a version that is part of an API or a **format**, or a **word** of the business, such as a new **password**. Exempt: an **imposed name**.

## Why

The moment a name records passes with the next change, and the name then lies.

## Examples

```pseudo title="Avoid"
function parseInvoiceV2(text)
let oldClient = connect(address)
type ImprovedInvoice
```

```pseudo title="Prefer"
function parseInvoice(text)
let reportingClient = connect(address)
type Invoice
```
