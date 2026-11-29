---
level: should
fact-type: value-held-in-runtime-entity
about: {role: holder, concept: trace}
with: []
tightens: null
---

Every new **trace** started for a caller that is no **trusted caller** links to the W3C **Trace Context** it was sent.

## Why

A new trace with no link to the one it was sent loses the path the work took before it reached the program, so a failure that crossed both systems is traced on neither side.

## Examples

```pseudo title="Avoid"
# libs/trace-middleware/start-trace
function startTrace(request, trustedCallers)
  let sent = parseTraceparent(request.headers["traceparent"])

  if trustedCallers.includes(request.caller) then
    return continueTrace(sent)

  return createTrace()
```

```pseudo title="Prefer"
# libs/trace-middleware/start-trace
function startTrace(request, trustedCallers)
  let sent = parseTraceparent(request.headers["traceparent"])

  if trustedCallers.includes(request.caller) then
    return continueTrace(sent)

  return createTrace({ links: sent is <absent> ? [] : [sent] })
```
