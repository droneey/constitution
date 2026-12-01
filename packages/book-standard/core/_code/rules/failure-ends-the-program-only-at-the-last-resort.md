---
level: must
fact-type: failure-handled-by-code
about:
  role: failure
  concept: failure
with: []
tightens: null
---

Every **failure** ends the **program** only at a **handler of last resort**. A **failure** that no **work** owns ends the **program** there, with a failing **exit code**.

## Why

Code that ends the program where it meets a failure skips the handler that would show its user what happened, and the cleanup a stop owes its work.

## Examples

```pseudo title="Avoid"
# cli/commands/export-invoices
let invoices = call invoiceRepository.listForMonth(month, context)

if invoices is empty then
  print("no invoices")
  exitProcess(1)
```

```pseudo title="Prefer"
# cli/commands/export-invoices
let invoices = call invoiceRepository.listForMonth(month, context)

if invoices is empty then
  throw new NoInvoicesError({ month })
```
