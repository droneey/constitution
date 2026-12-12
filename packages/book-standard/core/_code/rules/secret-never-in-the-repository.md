---
level: must
fact-type: value-written-in-artefact
about:
  role: value
  concept: secret
with: []
tightens: null
---

No **secret** is written anywhere in the **repository**, such as in **code**, **configuration**,
**documents**, **test code** or **fixtures**, in any form that reveals it,
such as in clear or encrypted to a key the **repository** holds.

## Why

A secret in the repository is readable by everyone who can read it, and by every copy made of it.

## Examples

```pseudo title="Avoid"
# payments/infrastructure/card-gateway/payment.adapter
let paymentsApiKey = "pk-7f3a…"
```

```pseudo title="Prefer"
# root/payments
let payments = createCardPaymentAdapter({
  client,
  apiKey: function() secrets.read(PAYMENTS_KEY_NAME),
})
```
