---
level: should
fact-type: spec-proves-boundary
about: {role: spec, concept: spec}
with: []
tightens: null
---

Every **message consumer**'s **specs** deliver one **message** twice and check that its **effect** happened once.

## Why

Redelivery is rare on a developer's machine and certain in production, so only a case exercises it before a customer is charged twice.

## Examples

```text title="Avoid"
on-order-paid.test
  should add points when the order is paid
  should refuse the message when its customer is unknown
```

```text title="Prefer"
on-order-paid.test
  should add points when the order is paid
  should refuse the message when its customer is unknown
  should add points once when the message is delivered twice
```
