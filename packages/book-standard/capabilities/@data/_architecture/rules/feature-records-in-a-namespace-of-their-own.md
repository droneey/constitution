---
level: should
fact-type: value-held-in-runtime-entity
about:
  role: value
  concept: stored-record
with: []
tightens: null
---

Every **feature**'s **stored records** live in a **namespace** of their own.
In a **store** that has no **namespaces**, they live under a **name** prefix of their own.

## Why

Records that share a namespace with another feature's cannot be told apart by name,
so a reader cannot say which feature owns a record,
and no grant of the store can keep one feature's code from the other's records.

## Examples

```text title="Avoid"
shop store
├── orders
├── order_lines
├── invoices
└── invoice_lines
```

```text title="Prefer"
shop store
├── orders/
│   ├── orders
│   └── order_lines
└── invoices/
    ├── invoices
    └── invoice_lines
```

```text title="Prefer"
shop store, with no namespaces
├── orders_orders
├── orders_order_lines
├── invoices_invoices
└── invoices_invoice_lines
```
