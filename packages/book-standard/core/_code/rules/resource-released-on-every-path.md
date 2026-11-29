---
level: must
fact-type: code-releases-resource
about: {role: resource, concept: resource}
with: []
tightens: null
---

Every **resource** the **code** acquires, a handle, a connection, a **lock** or a subscription, is released on every **way out**, a **failure**'s included. Exempt: a **resource** an owner holds beyond the block of **code** that acquired it, once the owner holds it.

## Why

A release written only on the path that succeeds leaks on the first failure, and the leak shows far from its cause.

## Examples

```pseudo title="Avoid"
function exportInvoices(path, invoices)
  let file = files.open(path)
  file.write(formatCsv(invoices))
  file.close()
```

```pseudo title="Prefer"
function exportInvoices(path, invoices)
  let file = files.open(path)

  try
    file.write(formatCsv(invoices))
  finally
    file.close()
```
