---
level: should
fact-type: value-has-measure
about:
  role: value
  concept: message
with:
- observability
tightens: null
---

Every stall of **message** **work** counts against the objective its **alerts** watch. The time from a **message**'s arrival to its **effect** has an objective, against which a **message** moved to its **dead letters** counts as failed.

## Why

A dead letter is work the program gave up on, and users feel it only as an effect that comes late or never, which is what the objective measures.

## Examples

```text title="Avoid"
alert      loyalty-points consumer errors above 10 a minute
```

```text title="Prefer"
objective  loyalty points added within 5 minutes of order-paid
target     99.5% over 28 days
failed     took longer than 5 minutes, or dead-lettered
alert      error budget burning 14.4 times too fast for 1 hour
```
