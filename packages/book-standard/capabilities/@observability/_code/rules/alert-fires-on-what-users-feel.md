---
level: should
fact-type: alert-fires-on-quality
about: {role: alert, concept: alert}
with: []
tightens: null
---

Every **alert** on the health of served **work** fires on the rate at which an objective's error budget burns. That budget is the share of the **work items** in the objective's window that its target lets fail. The **alert** never fires on a single sample past a fixed bound, nor on a cause such as a busy processor.

## Why

An alert on a cause wakes someone for what nobody noticed and stays silent for a failure with a cause nobody listed, and one on a fixed bound fires on every short spike and misses a slow burn that spends the budget all the same, while the rate at which the budget burns, watched over a long and a short window together, catches both — alert on symptoms, not causes.

## Examples

```text title="Avoid"
alert check-out
  fires when  processor above 90%
          or  one sample of p99 above 2 s
```

```text title="Prefer"
alert check-out
  objective   99.5% within 2 s, over 28 days
  fires when  the error budget burns 14 times
              too fast over 1 hour and over
              the last 5 minutes
```
