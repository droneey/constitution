---
level: should
fact-type: value-built-by-code
about:
  role: builder
  concept: code
with: []
tightens: null
---

Every **unit** is ready to use once its constructor or **factory** returns, never waiting for a further **call** to set it up.

## Why

A unit that needs a call after it is built fails for the first caller who does not make it, at run time and far from the step it missed.

## Examples

```pseudo title="Avoid"
let mailer = new Mailer()
# forget one, and send fails
mailer.connect(smtpHost)
mailer.setSender(billingAddress)
mailer.send(invoiceEmail)
```

```pseudo title="Prefer"
let mailer = createMailer({
  host: smtpHost,
  sender: billingAddress
})
mailer.send(invoiceEmail)
```
