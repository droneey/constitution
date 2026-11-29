---
level: must
fact-type: function-changes-runtime-entity
about: {role: function, concept: command}
with: []
tightens: null
---

When a **command** starts something under an **identifier** already taken with the **operation input** that start carries, whatever moves that thing made since, it changes nothing: it raises no **failure** and yields no **event**.

## Why

A retried start that creates a second thing, or fails where the first attempt took effect, turns every lost answer into a duplicate or a false failure — the idempotent receiver.

## Examples

```pseudo title="Avoid"
# invoices/application/use-cases/commands/issue-invoice.use-case
function createIssueInvoice({ invoiceRepository })
  return function(input, context)
    if call invoiceRepository.find(input.invoiceId, context) is not <absent> then
      throw new InvoiceAlreadyExistsError({ invoiceId: input.invoiceId })

    call invoiceRepository.save(Invoice.issue(input.invoiceId, input.orderId), context)
```

```pseudo title="Prefer"
# invoices/application/use-cases/commands/issue-invoice.use-case
function createIssueInvoice({ invoiceRepository })
  return function(input, context)
    let existing = call invoiceRepository.find(input.invoiceId, context)

    if existing is <absent> then
      call invoiceRepository.save(Invoice.issue(input.invoiceId, input.orderId), context)
      return

    if not Invoice.checkIsIssuedFor(existing, input.orderId) then
      throw new InvoiceIdClashError({ invoiceId: input.invoiceId })
```
