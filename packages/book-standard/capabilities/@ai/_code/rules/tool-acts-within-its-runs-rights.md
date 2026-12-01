---
level: must
fact-type: code-uses-value
about:
  role: code
  concept: model-tool
with: []
tightens: null
---

Every **model tool** a **language model** calls acts with no more rights than whoever its **model run** acts for. A **model tool** of a **model run** that acts for a **person** acts with no more rights than that **person**. A **model tool** of an **unattended run**, where the **run** acts for no **person**, acts with a service identity scoped to the **run**'s **model task**.

## Why

A language model is steered by what it reads, so a model tool with more rights than its person, or than its model task needs when no person stands behind the run, lends them to whoever wrote that text — least privilege.

## Examples

```pseudo title="Avoid"
let readInvoice = modelTool("read_invoice", function(args, run)
  return invoices.find(args.invoiceId, adminCredentials))
```

```pseudo title="Prefer"
let readInvoice = modelTool("read_invoice", function(args, run)
  return invoices.find(args.invoiceId, run.person.credentials))
```
