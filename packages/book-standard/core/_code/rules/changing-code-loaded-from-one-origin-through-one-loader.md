---
level: must
fact-type: artefact-reached-through-artefact
about: {role: reached, concept: download}
with: []
tightens: null
---

Every **download** its maker changes by design, such as a tag manager's or a payment provider's script, is loaded by the **program** only from the one **origin** it allows that **code**, through one loader.

## Why

A download no digest checks runs whatever its address serves, the version it names included, once that address or its server is taken.

## Examples

```pseudo title="Avoid"
# presentation/checkout/page
loadScript("https://cdn.example/pay.js")
loadScript("https://pay.example/v3/pay.js")
```

```pseudo title="Prefer"
# presentation/checkout/payment-loader
function loadPayments()
  return loadScript(PAYMENTS_ORIGIN + "/v3/pay.js")
# the one loader, from the one origin the program allows it
```
