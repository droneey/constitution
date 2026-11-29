---
level: should
fact-type: code-lies-in-code
about: {role: part, concept: conversion}
with: []
tightens: null
---

Every **conversion** between two **types** whose homes may not know each other is held by the **code** that knows both.

## Why

A conversion spelled on one of two types whose homes may not know each other makes one home know the other, so the code that already knows both holds it.

## Examples

```pseudo title="Avoid"
# orders/domain/order/entities/order.aggregate
type Order = { id: OrderId, lines: List<OrderLine> }
  function convertToInvoiceDraft(order) -> InvoiceDraft  # orders may not know invoices
```

```pseudo title="Prefer"
# root/order-invoicing
function convertToInvoiceDraft(order: Order) -> InvoiceDraft
```
