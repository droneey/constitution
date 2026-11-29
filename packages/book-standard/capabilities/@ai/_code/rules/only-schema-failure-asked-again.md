---
level: must
fact-type: code-uses-value
about: {role: value, concept: unfinished-model-output}
with: []
tightens: null
---

Of **unfinished model outputs**, only one that failed its **schema** is asked for again.

## Why

A refusal, a filter or a stop at a bound comes back the same on every attempt, so asking again pays for the same failure, while a sample that missed its schema may well pass on the next.

## Examples

```pseudo title="Avoid"
let maxTriageAttempts = 3

function triageTicket(ticket, context)
  repeat maxTriageAttempts times
    let result = model.generate(buildTicketTriageCall(ticket, context))
    if result.stopReason is "end" then
      let parsed = ticketTriageSchema.parse(result.text)
      if parsed is Valid then
        return parsed.value

  throw new TriageFailedError(ticket.id)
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
