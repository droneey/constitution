---
level: should
fact-type: occurrence-recorded-in-diagnostic
about: {role: occurrence, concept: occurrence}
with: []
tightens: null
---

Every **work item** and every **call** it makes to another system runs in a **span** named after its **operation**.

## Why

A step that runs in no span is missing from its trace, so the time it took shows as a gap nobody can place.

## Examples

```pseudo title="Avoid"
# libs/trace-middleware/trace-work-item
function traceWorkItem(operation, handle, trustedCallers)
  return function(request, context)
    bindTraceId(startTrace(request, trustedCallers))

    return handle(request, context)  # its time shows as a gap in the trace
```

```pseudo title="Prefer"
# libs/trace-middleware/trace-work-item
function traceWorkItem(operation, handle, trustedCallers)
  return function(request, context)
    let span = tracer.startSpan(operation, { parent: startTrace(request, trustedCallers) })

    try
      let answer = await handle(request, { ...context, span })
      span.setOutcome(Succeeded)

      return answer
    catch failure
      span.setOutcome(Failed, failure.code)
      throw failure
    finally
      span.end()
```
