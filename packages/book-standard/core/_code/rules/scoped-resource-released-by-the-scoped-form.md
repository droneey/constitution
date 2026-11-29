---
level: should
fact-type: code-releases-resource
about: {role: resource, concept: resource}
with: []
tightens: null
---

Where the **language** has a scoped form of release, every **resource** whose life is one block of **code** is released by it.

## Why

A release written by hand on each way out is missed on the way out added next, where the scoped form releases on every one, a failure's included.

## Examples

```pseudo title="Avoid"
function exportInvoices(path, invoices)
  let file = files.open(path)

  try
    file.write(formatCsv(invoices))
  finally
    file.close()
```

```pseudo title="Prefer"
function exportInvoices(path, invoices)
  using file = files.open(path)
  file.write(formatCsv(invoices))
```
