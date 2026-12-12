---
level: must
fact-type: occurrence-has-quality
about:
  role: occurrence
  concept: access
with: []
tightens: null
---

While the **program** serves several tenants,
every **access** to a tenant's data is scoped to the caller's tenant.
The scope is set where the **access** is made, so none reaches another tenant's data.

## Why

One read that forgets the scope shows one customer's data to another.

## Examples

```pseudo title="Avoid"
# invoices/infrastructure/database/invoice-queries.adapter
function listOverdue(today, context)
  return database.invoices.where(invoice ->
    invoice.dueAt < today)   # every tenant's invoices
```

```pseudo title="Prefer"
# invoices/infrastructure/database/invoice-queries.adapter
function listOverdue(today, context)
  return database.invoices.where(invoice ->
    invoice.tenantId is context.actor.tenantId
    and invoice.dueAt < today)
```
