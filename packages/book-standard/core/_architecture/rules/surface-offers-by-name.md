---
level: should
fact-type: code-offers-code
about:
  role: offerer
  concept: surface
with: []
tightens: null
---

Every **surface**, a **further published entry** included, offers what it offers by **name**, never re-exporting everything.

## Why

A surface that offers more than its callers may couple to, or a wildcard, hands out internals nobody chose to offer, and every caller of them breaks when they change — information hiding.

## Examples

```pseudo title="Avoid"
# features/invoices/<surface>
export * from "./application/use-cases"
export * from "./domain/invoice/value-objects"
```

```pseudo title="Prefer"
# features/invoices/<surface>
export { issueInvoice, findInvoice } from "./application/use-cases"
export { InvoiceNumber } from "./domain/invoice/value-objects"
```
