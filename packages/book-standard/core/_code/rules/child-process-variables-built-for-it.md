---
level: must
fact-type: process-receives-value
about:
  role: process
  concept: process
with: []
tightens: null
---

Every **process** the **program** starts receives only the **environment variables** it needs, built for it, never the **program**'s whole environment. Exempt: a variable other than a **secret** that a script whose one job is to run other **programs** passes on from what its caller built for them.

## Why

A child inherits every variable by default, a secret among them, and passes each one it does not need on to its own children and into what it prints, and a script that runs several programs passes on what its caller built for them, so a secret it hands to every one of them reaches each one's children and what each prints. A reviewer tells a breach by the counterfactual test: a variable is not needed if it could be removed with the job still done in every case it has, reaching nothing it did not reach before, and a tool holds the clear-cut breach, the whole environment passed on — least privilege.

## Examples

```pseudo title="Avoid"
call run("render-invoice", invoiceId,
  env: process.environment)
```

```pseudo title="Avoid"
call run("render-invoice", invoiceId,
  env: {
    PATH: process.environment.PATH,
    LOCALE: invoice.locale,
    PAYMENTS_API_KEY: config.paymentsApiKey
  })
```

```pseudo title="Prefer"
call run("render-invoice", invoiceId,
  env: {
    PATH: process.environment.PATH,
    LOCALE: invoice.locale
  })
```
