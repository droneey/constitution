---
level: should
fact-type: value-held-in-runtime-entity
about: {role: holder, concept: span}
with: []
tightens: null
---

Every **span** of a **work item**, or of a **call** it makes to another system, records the outcome of its **operation**.

## Why

A span with no outcome shows where the time went but not which step failed, so the trace of a failure reads as one of a success.

## Examples

```pseudo title="Avoid"
# libs/trace-middleware/trace-work-item
function traceWorkItem(operation, handle, trustedCallers)
  return function(request, context)
    let span = tracer.startSpan(operation, { parent: startTrace(request, trustedCallers) })

    try
      return await handle(request, { ...context, span })
    finally
      span.end()  # a failure reads as a success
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
