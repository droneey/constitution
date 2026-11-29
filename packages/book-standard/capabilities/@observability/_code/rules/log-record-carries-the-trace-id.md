---
level: should
fact-type: value-held-in-runtime-entity
about: {role: holder, concept: log-record}
with: []
tightens: null
---

Every **log record** carries the **trace id** of its **work item**.

## Why

A record without its trace id cannot be found with the other records of its work item across the functions and libraries it passed through.

## Examples

```pseudo title="Avoid"
# root/logging
let logger = createLogger({
  sink: telemetryPipeline(stdout)
})
```

```pseudo title="Prefer"
# root/logging
let logger = createLogger({
  sink: telemetryPipeline(stdout),
  enrich: [traceContextFields]
})
```
