---
level: should
fact-type: value-held-in-runtime-entity
about: {role: value, concept: stored-record}
with: []
tightens: null
---

While its **store** has no **namespaces**, every **feature**'s **stored records** live under a **name** prefix of their own.

## Why

Records that share a namespace with another feature's cannot be told apart by name, so a reader cannot say which feature owns a record, and no grant of the store can keep one feature's code from the other's records.

## Examples

```text title="Avoid"
shop store, no namespaces
├── orders
├── order_lines
├── invoices
└── invoice_lines
```

```text title="Prefer"
shop store, no namespaces
├── orders_orders
├── orders_order_lines
├── invoices_invoices
└── invoices_invoice_lines
```
