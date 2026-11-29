---
level: must
fact-type: function-takes-parameter
about: {role: function, concept: command}
with: []
tightens: null
---

Every **command** that starts something takes the **identifier** of what it starts from its caller, who makes it even where an **outside system** mints its own.

## Why

An identifier the caller makes lets it retry the command safely and find what the command started even when the answer to the first attempt was lost — command–query separation, in its strict form.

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
