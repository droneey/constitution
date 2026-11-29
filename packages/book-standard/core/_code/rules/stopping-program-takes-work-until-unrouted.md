---
level: must
fact-type: code-runs-work
about: {role: runner, concept: program}
with: []
tightens: null
---

When told to stop, every **program** that is routed **work** keeps taking it until nothing routes **work** to it. Exempt: a **program** a second **request** to stop ended at once.

## Why

A program that refuses work while a balancer or a queue still routes it there fails every request sent in between, though nothing was wrong — the twelve-factor app.

## Examples

```pseudo title="Avoid"
on stopSignal
  server.refuseNewRequests()
  server.finishInFlight(within: STOP_BOUND)
```

```pseudo title="Prefer"
on stopSignal
  health.reportStopping()
  waitUntil(balancer.hasStoppedRouting, within: STOP_BOUND)

  server.refuseNewRequests()
  server.finishInFlight(within: STOP_BOUND)
```
