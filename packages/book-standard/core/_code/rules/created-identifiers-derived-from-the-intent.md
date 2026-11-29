---
level: should
fact-type: value-derived-from-value
about: {role: derived, concept: identifier}
with: []
tightens: null
---

Every **identifier** of what a repeatable **operation** creates is derived from its **intent**.

## Why

An identifier minted afresh at each attempt makes a repeat create a second thing beside the first, where one derived from the intent finds the first.

## Examples

```pseudo title="Avoid"
function issueInvoice(order, context)
  let invoiceId = InvoiceId.create(randomUuid())
  call invoices.add(Invoice.issue(invoiceId, order), context)
```

```pseudo title="Prefer"
function issueInvoice(order, context)
  let invoiceId = InvoiceId.create(uuidFromName(INVOICE_NAMESPACE, order.id))
  call invoices.add(Invoice.issue(invoiceId, order), context)
```
