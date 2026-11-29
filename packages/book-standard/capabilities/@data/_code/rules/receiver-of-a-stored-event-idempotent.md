---
level: must
fact-type: occurrence-changes-runtime-entity
about: {role: changed, concept: receiver}
with: []
tightens: receiver-gives-a-repeat-the-first-effect
---

Every **receiver** of an **event of a stored change** is idempotent: a second hand-on of the **event** repeats none of its **effects**.

## Why

An event is handed on at least once, so a receiver that is not idempotent charges, sends or creates a second time when the event arrives twice — the idempotent receiver.

## Examples

```pseudo title="Avoid"
# invoices/application/use-cases/commands/issue-invoice.use-case
function createIssueInvoice({ invoiceRepository, ids })
  return function(input, context)
    let issued = issue(ids.next(), input.orderId, input.amountCents)  # a second OrderPlaced issues a second invoice

    await invoiceRepository.save(issued.invoice, [issued.event], context)
```

```pseudo title="Prefer"
# invoices/application/use-cases/commands/issue-invoice.use-case
function createIssueInvoice({ invoiceRepository })
  return function(input, context)
    let invoiceId = deriveInvoiceIdForOrder(input.orderId)

    if await invoiceRepository.find(invoiceId, context) is not <absent> then
      return

    let issued = issue(invoiceId, input.orderId, input.amountCents)

    await invoiceRepository.save(issued.invoice, [issued.event], context)
```
