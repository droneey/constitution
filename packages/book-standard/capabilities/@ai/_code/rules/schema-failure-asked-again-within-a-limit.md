---
level: must
fact-type: code-uses-value
about: {role: value, concept: unfinished-model-output}
with: []
tightens: null
---

Every **unfinished model output** that failed its **schema** is asked for again at most as often as the project sets.

## Why

A sample that missed its schema may well pass on the next, but one asked for again without a limit pays for every attempt while the language model keeps missing it.

## Examples

```pseudo title="Avoid"
function triageTicket(ticket, context)
  while true
    let result = model.generate(buildTicketTriageCall(ticket, context))
    if result.stopReason is not "end" then
      throw new UnfinishedTriageError(ticket.id, result.stopReason)

    let parsed = ticketTriageSchema.parse(result.text)
    if parsed is Valid then
      return parsed.value
```

```pseudo title="Prefer"
let maxTriageAttempts = 3

function triageTicket(ticket, context)
  repeat maxTriageAttempts times
    let result = model.generate(buildTicketTriageCall(ticket, context))
    if result.stopReason is not "end" then
      throw new UnfinishedTriageError(ticket.id, result.stopReason)

    let parsed = ticketTriageSchema.parse(result.text)
    if parsed is Valid then
      return parsed.value

  throw new TriageSchemaError(ticket.id)
```
