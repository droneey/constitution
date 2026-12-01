---
level: must
fact-type: function-takes-parameter
about:
  role: function
  concept: command
with: []
tightens: null
---

Every **command** that starts something takes the **identifier** of what it starts from its caller, as an **idempotency key**. Its caller makes it even where an **outside system** mints its own. When a **command** starts something under an **identifier** already taken, with the **operation input** that start carries, it changes nothing, whatever moves that thing made since, raising no **failure** and yielding no **event**. When it starts one under an **identifier** taken with another **operation input**, it changes nothing and fails as a **clash**.

## Why

An identifier the caller makes lets it retry safely and find what it started when the first answer was lost, while a retried start that creates a second thing, fails falsely, or overwrites another caller's data turns every lost answer into a duplicate or a loss — the idempotent receiver.

## Examples

```pseudo title="Avoid"
# invoices/application/use-cases/commands/issue-invoice.use-case
function createIssueInvoice({ invoiceRepository, invoiceIds })
  return function(input, context)
    let invoiceId = invoiceIds.next()

    call invoiceRepository.save(Invoice.issue(invoiceId, input.orderId), context)
```

```pseudo title="Prefer"
# invoices/application/use-cases/commands/issue-invoice.use-case
function createIssueInvoice({ invoiceRepository })
  return function(input, context)
    call invoiceRepository.save(Invoice.issue(input.invoiceId, input.orderId), context)

# invoices/presentation/bindings/commands/issue-invoice
let input = parseIssueInvoiceInput({ invoiceId: invoiceIds.next(), orderId: request.body.orderId })
call issueInvoice(input, context)
```
