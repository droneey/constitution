---
level: must
fact-type: value-interpreted-under-ambient-value
about:
  role: value
  concept: duration
with: []
tightens: null
---

Every **duration** the **program** measures is read from a monotonic clock,
never from the **wall clock**.

## Why

A wall clock that jumps (a correction, a change of season) corrupts every duration measured across
the jump.

## Examples

```pseudo title="Avoid"
let startedAt = wallClock.readTime()

call chargePayment(payment)

let elapsed = wallClock.readTime()
  - startedAt
# a clock correction can make it < 0
```

```pseudo title="Prefer"
let startedAt = monotonicClock.readTime()

call chargePayment(payment)

let elapsed = monotonicClock.readTime()
  - startedAt
```
