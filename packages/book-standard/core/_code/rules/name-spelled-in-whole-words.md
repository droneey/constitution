---
level: should
fact-type: name-conveys-meaning
about: {role: name, concept: name}
with: []
tightens: null
---

Every **name** is spelled in whole **words**, with no **abbreviation** the business does not already use.

## Why

An abbreviation the business does not use is decoded anew by each reader.

## Examples

```pseudo title="Avoid"
let custAddr = Customer.getAddress(cust)
let invQty = Invoice.countLines(inv)
let dlvDt = Shipment.getDeliveryDate(shpmt)
```

```pseudo title="Prefer"
let customerAddress = Customer.getAddress(customer)
let invoiceLineCount = Invoice.countLines(invoice)
let deliveryDate = Shipment.getDeliveryDate(shipment)
let vatRate = TaxTable.getRate(country)
```
