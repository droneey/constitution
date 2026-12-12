---
level: must
fact-type: value-holds-value
about:
  role: whole
  concept: command-report
with: []
tightens: null
---

Every **command's report** is addressed by the **identifier** its caller made
or by the **call context**.

## Why

A report addressed to no one reaches whoever listens,
so the reports of two commands running at once mix, and each user sees the other's.

## Examples

```pseudo title="Avoid"
# catalogue/application/use-cases/commands/import-products.use-case
for batch in splitIntoBatches(input.products)
  call productRepository.addAll(batch, context)
  call progressReporter.report(ImportedBatch({ count: batch.size }))
```

```pseudo title="Prefer"
# catalogue/application/use-cases/commands/import-products.use-case
for batch in splitIntoBatches(input.products)
  call productRepository.addAll(batch, context)
  call progressReporter.report(input.importId, ImportedBatch({ count: batch.size }))
```
