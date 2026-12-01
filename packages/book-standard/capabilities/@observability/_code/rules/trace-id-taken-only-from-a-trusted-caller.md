---
level: must
fact-type: occurrence-recorded-in-diagnostic
about:
  role: occurrence
  concept: work-item
with: []
tightens: null
---

Every **work item** continues the **trace** its caller sent only when that caller is a **trusted caller**. From any other caller it starts a new **trace**.

## Why

A trace id taken from anyone lets an outsider tie their requests into the program's traces or flood one trace with records.

## Examples

```pseudo title="Avoid"
# libs/trace-middleware/start-trace
function startTrace(request, trustedCallers)
  return continueTrace(parseTraceparent(request.headers["traceparent"]))  # anyone's trace
```

```pseudo title="Prefer"
# libs/trace-middleware/start-trace
function startTrace(request, trustedCallers)
  let sent = parseTraceparent(request.headers["traceparent"])

  if trustedCallers.includes(request.caller) then
    return continueTrace(sent)

  return createTrace({ links: sent is <absent> ? [] : [sent] })
```
