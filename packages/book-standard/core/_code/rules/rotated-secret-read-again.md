---
level: must
fact-type: process-receives-value
about:
  role: value
  concept: secret
with: []
tightens: null
---

While the **program** runs, every **secret** its **host** rotates is read again,
through the **name** and **type** it was first read through.

## Why

A secret read once at start fails every call after its host rotates it.

## Examples

```pseudo title="Avoid"
# root/payments
let apiKey = secrets.read(PAYMENTS_KEY_NAME)
let client = createPaymentClient({ apiKey })
```

```pseudo title="Prefer"
# root/payments
let client = createPaymentClient({
  apiKey: function() secrets.read(PAYMENTS_KEY_NAME),
})
```
