---
level: should
fact-type: word-names-concept
about:
  role: concept
  concept: concept
with: []
tightens: null
---

Every **concept** has one **word**, never two.

## Why

A reader who sees two words assumes two things, and a search for one misses the other.

## Examples

```pseudo title="Avoid"
let user = fetchUser(userId)
let order = loadOrder(orderId)
let invoice = getInvoice(invoiceId)
```

```pseudo title="Prefer"
let user = findUser(userId)
let order = findOrder(orderId)
let invoice = findInvoice(invoiceId)
```
