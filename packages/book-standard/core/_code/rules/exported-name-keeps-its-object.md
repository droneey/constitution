---
level: should
fact-type: name-contains-word
about: {role: name, concept: name}
with: []
tightens: null
---

Every **name** a **module** exports keeps the **name** of the object it belongs to.

## Why

A name a module exports is read without its module, so it keeps the object its module would otherwise have said, where a member read beside its owner need not.

## Examples

```pseudo title="Avoid"
# invoices/invoice
export function computeTotal(invoice) -> Money
export function getPlaceholderText() -> Text
```

```pseudo title="Prefer"
# invoices/invoice
export function computeInvoiceTotal(invoice) -> Money
export function getInvoicePlaceholderText() -> Text
```
