---
level: must
fact-type: function-fails-with-failure
about: {role: function, concept: command}
with: []
tightens: null
---

When a **command** starts something under an **identifier** already taken with an **operation input** other than the one that start carries, it fails as a **clash**.

## Why

A start answered as done tells its caller that what it asked for exists when something else does — the idempotent receiver.

## Examples

```pseudo title="Avoid"
# invoices/application/use-cases/commands/issue-invoice.use-case
function createIssueInvoice({ invoiceRepository })
  return function(input, context)
    let existing = call invoiceRepository.find(input.invoiceId, context)

    if existing is not <absent> then
      return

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
