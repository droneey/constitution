---
level: must
fact-type: function-returns-value
about:
  role: value
  concept: answer
with: []
tightens: null
---

Every request for an object its caller may not see gets exactly the **answer** it would get if the object did not exist.

## Why

A refusal given only to objects that exist confirms that the object exists, and either answer given alike to all hides it.

## Examples

```pseudo title="Avoid"
# invoices/application/use-cases/queries/get-invoice.use-case
function createGetInvoice({ invoiceQueries })
  return function(input, context)
    let invoice = invoiceQueries.find(input.invoiceId, context)

    if invoice is <absent> then
      throw new InvoiceNotFoundError(input.invoiceId)

    if invoice.accountId is not context.actor.accountId then
      throw new AccessDeniedError(input.invoiceId)   # confirms the invoice exists

    return invoice
```

```pseudo title="Prefer"
# invoices/application/use-cases/queries/get-invoice.use-case
function createGetInvoice({ invoiceQueries })
  return function(input, context)
    let invoice = invoiceQueries.find(input.invoiceId, context)

    if invoice is <absent> or invoice.accountId is not context.actor.accountId then
      throw new InvoiceNotFoundError(input.invoiceId)

    return invoice
```
