---
level: must
fact-type: process-receives-value
about:
  role: process
  concept: process
with: []
tightens: null
---

Every **process** the **program** starts receives no **secret** it does not need.
A **program** whose environment holds a **secret** builds the **environment variables** of each
**process** it starts, never passing its whole environment on.

## Why

A child inherits every variable by default, a secret among them,
and passes each one on to its own children and into what it prints,
so a secret it does not need reaches all of them,
while a variable that grants nothing does no harm there.
A script that runs several programs passes on what its caller built for them,
so a secret it hands to every one of them reaches each one's children and what each prints.
A reviewer tells a breach by the counterfactual test:
a secret is not needed if it could be removed with the job still done in every case it has,
and a tool holds the clear-cut breach, the whole environment passed on — least privilege.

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
