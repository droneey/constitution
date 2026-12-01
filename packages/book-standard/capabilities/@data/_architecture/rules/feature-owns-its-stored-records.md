---
level: should
fact-type: code-reads-runtime-entity
about:
  role: read
  concept: stored-record
with: []
tightens: null
---

Every **feature**'s **stored records** are read and written only by its own **adapter modules**, with their **edge workers**. Another **feature** reaches them only through the owner's **operations**, composed in composition, never by a **read** of the owner's **store**, a join or a view over its records.

## Why

A read of another feature's records couples the two through the store, where no import rule sees it, and the owner can no longer change its schema alone.

## Examples

```pseudo title="Avoid"
# invoices/infrastructure/database/invoice-queries.adapter
listWithOrders: function(customerId, context)
  return client.findAll(
    join(InvoiceSchema, OrderSchema, { on: "orderId" }),  # reads the orders feature's records
    { customerId },
    { signal: context.signal })
```

```pseudo title="Prefer"
# composition/customer-statement/application/use-cases/queries/get-statement.use-case
function createGetStatement({ listInvoices, listOrders })
  return function(input, context)
    let invoices = await listInvoices({ customerId: input.customerId }, context)
    let orders = await listOrders({ customerId: input.customerId }, context)

    return buildStatement(invoices, orders)
```
