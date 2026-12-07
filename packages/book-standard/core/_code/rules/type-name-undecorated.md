---
level: should
fact-type: name-contains-word
about:
  role: name
  concept: type-name
with: []
tightens: null
---

Every **type name** says what its thing is, never marked with a **construct mark**. No **type name** ends in a **collection suffix**, which ends only a **file**'s **name**, as `OrderTypes` or `DateUtils` would. Exempt: an **imposed name**.

## Why

The declaration already shows the kind, the mark lengthens the name at every use, and it turns false the day the construct changes while the meaning stays.

## Examples

```pseudo title="Avoid"
interface IPaymentPort
type OrderType = { ... }
class InvoiceClass
```

```pseudo title="Prefer"
interface PaymentPort
type Order = { ... }
class Invoice
```
