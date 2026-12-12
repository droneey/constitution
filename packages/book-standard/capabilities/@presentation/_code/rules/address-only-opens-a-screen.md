---
level: must
fact-type: code-uses-value
about:
  role: value
  concept: screen-address
with: []
tightens: null
---

Every **screen address** only opens its **screen** with its parameters,
in a URL and in a deep **link** alike.
It performs no action, such as a payment, a send or a change of **settings**,
until the **person** confirms it there.

## Why

Anyone can craft a link and get it tapped, so a link that acts at once acts for its author,
not for the user.

## Examples

```pseudo title="Avoid"
route("/invoices/:invoiceId/pay", InvoiceAddress, function(params)
  call payInvoice(params.invoiceId)

  return InvoicePaidScreen(invoiceId: params.invoiceId))
```

```pseudo title="Prefer"
route("/invoices/:invoiceId/pay", InvoiceAddress, function(params)
  return PayInvoiceScreen(invoiceId: params.invoiceId))

component PayInvoiceScreen({ invoiceId })
  let invoice = showInvoice(invoiceId)

  return Button(
    label: "Pay " + formatMoney(invoice.total),
    onPress: function() onPayInvoice({ invoiceId })
  )
```
