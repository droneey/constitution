---
level: must
fact-type: code-uses-value
about: {role: code, concept: model-tool}
with: []
tightens: null
---

Every **model tool** a **language model** calls acts with no more rights than the **person** its **model run** acts for. Exempt: a **model tool** of an **unattended run**, where the **run** acts for no **person**.

## Why

A language model is steered by what it reads, so a model tool with more rights than its person lends them to whoever wrote that text — least privilege.

## Examples

```pseudo title="Avoid"
let readInvoice = modelTool("read_invoice", function(args, run)
  return invoices.find(args.invoiceId, adminCredentials))
```

```pseudo title="Prefer"
let readInvoice = modelTool("read_invoice", function(args, run)
  return invoices.find(args.invoiceId, run.person.credentials))
```
