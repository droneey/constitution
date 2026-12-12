---
level: should
fact-type: call-carries-value
about:
  role: call
  concept: port-call
with: []
tightens: null
---

Every **port call** of a **read** carries the **read**'s criterion,
as whose records or which statuses, from the **use case** as **parameters**,
as the **domain model**'s own **value** where the **domain model** also decides on it.

## Why

A criterion of the business written in an adapter is proven by no spec of the domain model
and forgotten by the next adapter of the same port — ports and adapters.

## Examples

```pseudo title="Avoid"
# invoices/infrastructure/database/invoice-repository.adapter
function listOverdue(today, context)
  return call query("""
    select * from invoices
    where due_on < $1 - interval '30 days' and status <> 'disputed'
    limit $2""", [today, PAGE_SIZE], context)
```

```pseudo title="Prefer"
# invoices/infrastructure/database/invoice-repository.adapter
function listDueBefore({ dueBefore, statuses }, context)
  return call query("""
    select * from invoices
    where due_on < $1 and status = any($2)
    limit $3""", [dueBefore, statuses.map(convertToStatusCode), PAGE_SIZE], context)

# invoices/application/use-cases/commands/send-reminders.use-case
let invoices = call invoiceRepository.listDueBefore({
  dueBefore: Invoice.computeOverdueCutoff(today),
  statuses: REMINDABLE_STATUSES,
}, context)
```
