---
level: must
fact-type: value-has-measure
about: {role: value, concept: time-limit}
with: []
tightens: null
---

Every **time limit** the **user** did not set that is offered for extension warns at least 20 seconds before it ends and is extended by a simple action, at least ten times. Exempt: a limit WCAG 2.2 exempts under Timing Adjustable, such as one of a real-time event or one that is essential.

## Why

A person who reads, types or moves slowly loses their work to a limit they never saw coming — WCAG 2.2, Timing Adjustable.

## Examples

```pseudo title="Avoid"
paymentFormLimit = {
  length: 10 minutes,
  onEnd: discardPaymentForm   # no warning, no way to extend
}
```

```pseudo title="Prefer"
paymentFormLimit = {
  length: 10 minutes,
  warnBefore: 2 minutes,
  extendBy: 10 minutes,
  maxExtensions: 10,
  onWarning: offerMoreTime,
  onEnd: discardPaymentForm
}
```
