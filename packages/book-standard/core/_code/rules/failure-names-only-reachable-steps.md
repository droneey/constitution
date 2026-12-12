---
level: should
fact-type: value-holds-value
about:
  role: part
  concept: next-step
with: []
tightens: null
---

Every **next step** a **failure** names exists,
is open to the one the **failure** reaches with the rights they hold,
and accepts what the **failure** names.

## Why

Whoever reads a failure (a person, a script, a language model) follows its advice literally,
so a step it cannot take leaves them stuck or retrying the same rejection.

## Examples

```pseudo title="Avoid"
throw new InvoiceLockedError({
  nextStep: "invoices edit "
    + invoice.id + " --force"
})
# no --force flag exists
```

```pseudo title="Prefer"
throw new InvoiceLockedError({
  nextStep: "invoices credit-note "
    + invoice.id
})
```
