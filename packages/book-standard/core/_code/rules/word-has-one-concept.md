---
level: should
fact-type: word-names-concept
about:
  role: word
  concept: word
with: []
tightens: null
---

Every **word** names one **concept**, never two. Exempt: a **word** the **glossary** gives one meaning in each part of the **program** it names.

## Why

A word read in a meaning its part does not give it misleads, and its reader acts on the wrong thing.

## Examples

```pseudo title="Avoid"
function closeInvoice(invoice)
  return invoice with { status: Paid }

function closeOrder(order)
  return order with { status: Cancelled }
```

```pseudo title="Prefer"
function settleInvoice(invoice)
  return invoice with { status: Paid }

function cancelOrder(order)
  return order with { status: Cancelled }
```
