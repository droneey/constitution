---
level: must
fact-type: value-held-in-runtime-entity
about:
  role: value
  concept: analytics-event
with: []
tightens: null
---

Every **analytics event** is stored by its **analytics service** with the IP **address** it came from truncated or dropped.

## Why

A service that keeps the address each event comes from identifies its person by it, so personal data leaks on the first event — privacy by default.

## Examples

```pseudo title="Avoid"
# infrastructure/web-analytics/analytics-sink.adapter
function createWebAnalyticsSink(config)
  let client = createClient({ project: config.project })  # stores each request's address

  return { send: function(event) client.capture(event.name, event.parameters) }
```

```pseudo title="Prefer"
# infrastructure/web-analytics/analytics-sink.adapter
function createWebAnalyticsSink(config)
  let client = createClient({ project: config.project, storeIpAddress: false })

  return { send: function(event) client.capture(event.name, event.parameters) }
```

## Destinations
