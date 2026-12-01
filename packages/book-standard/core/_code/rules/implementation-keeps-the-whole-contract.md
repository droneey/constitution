---
level: must
fact-type: implementation-implements-contract
about:
  role: implementation
  concept: implementation
with: []
tightens: null
---

Every **implementation** of a **contract** keeps all of it. No **operation** of it refuses as unsupported, requires more or promises less than the **contract** says.

## Why

A caller written against the contract breaks on the first call that reaches an implementation keeping less of it — the Liskov substitution principle.

## Examples

```pseudo title="Avoid"
type InvoiceRepositoryPort = { find(id), save(invoice) }

# invoices/infrastructure/archive/invoice-archive.adapter
class InvoiceArchiveAdapter implements InvoiceRepositoryPort
  function find(id)
    return restore(archiveFiles.find(id))

  function save(invoice)
    throw new NotSupportedError()
```

```pseudo title="Prefer"
type InvoiceQueriesPort = { find(id) }

# invoices/infrastructure/archive/invoice-archive.adapter
class InvoiceArchiveAdapter implements InvoiceQueriesPort
  function find(id)
    return restore(archiveFiles.find(id))
```
