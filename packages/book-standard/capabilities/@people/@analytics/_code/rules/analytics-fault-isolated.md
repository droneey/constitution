---
level: must
fact-type: failure-handled-by-code
about: {role: failure, concept: failure}
with: []
tightens: optional-part-isolated-from-its-faults
---

Every analytics destination is isolated from the others' faults. A **failure** of one or of its sending **code**, or one that never answers, never stops the **events** sent to the rest.

## Why

One broken service would otherwise blind every report, not only its own — the bulkhead pattern.

## Examples

```pseudo title="Avoid"
# infrastructure/analytics/fan-out.adapter
function createFanOut(sinks)
  return { send: function(event)
    for each sink in sinks
      call sink.send(event)  # one failure skips the sinks after it
  }
```

```pseudo title="Prefer"
# infrastructure/analytics/fan-out.adapter
function createFanOut(sinks, reportFault)
  return { send: function(event)
    for each sink in sinks
      try
        call sink.send(event)
      catch error
        reportFault(error, { sink: sink.name })
  }
```
