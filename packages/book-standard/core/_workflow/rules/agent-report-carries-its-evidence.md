---
level: must
fact-type: artefact-has-artefact
about: {role: artefact, concept: reported-outcome}
with: []
tightens: null
---

Every **reported outcome** comes with its **evidence**, such as a failing **case**'s **output**.

## Why

A person who cannot see the evidence cannot tell a report from a guess, and decides on the guess.

## Examples

```text title="Avoid"
Agent:  Found it: refunds fail for
        orders paid in two parts.
```

```text title="Prefer"
Agent:  Found it: refunds fail for
        orders paid in two parts.
  FAIL refund-order.use-case.test
    should refund both payments
    when the order was split
    expected 2 refunds, got 1
```
