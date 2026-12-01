---
level: should
fact-type: artefact-has-measure
about:
  role: artefact
  concept: message-consumer
with:
- observability
tightens: null
---

Every **message consumer** is measured by its lag, such as by a **metric**: the age of its oldest waiting **message** and the count of those waiting.

## Why

A queue hides an outage behind a growing backlog, and without its lag nobody can tell a slow message consumer from an idle one when the objective starts to burn.

## Examples

```pseudo title="Avoid"
call metrics.count("loyalty_points.messages_handled")
```

```pseudo title="Prefer"
call metrics.count("loyalty_points.messages_handled")

every 30 seconds
  call metrics.gauge("loyalty_points.oldest_waiting_seconds", queue.measureOldestAge())
  call metrics.gauge("loyalty_points.waiting_messages", queue.countWaiting())
```
