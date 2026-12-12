---
level: should
fact-type: code-reaches-outside-system
about:
  role: system
  concept: remote-system
with: []
tightens: null
---

Every **remote system** has one configured instance of its **remote transport**,
handed to every **adapter** that reaches that system.
The instance holds the system's base **address**, headers and **credentials**.

## Why

An adapter that builds its own instance speaks to the system its own way,
with its own address and credentials, and a spec must replace each instance apart.

It builds on `composition-root-assembles-the-program`.

## Examples

```pseudo title="Avoid"
# payments/infrastructure/payment-provider/payment.adapter
function createPaymentAdapter(config)
  let provider = new HttpTransport({ baseUrl: config.providerUrl, credentials: config.providerKey })

# billing/infrastructure/payment-provider/payout.adapter
function createPayoutAdapter(config)
  let provider = new HttpTransport({ baseUrl: config.providerUrl, credentials: config.payoutKey })
```

```pseudo title="Prefer"
# root/payment-provider
let paymentProvider = new HttpTransport({
  baseUrl: config.paymentProviderUrl,
  credentials: config.paymentProviderKey
})

let paymentAdapter = createPaymentAdapter(paymentProvider)
let payoutAdapter = createPayoutAdapter(paymentProvider)
```
