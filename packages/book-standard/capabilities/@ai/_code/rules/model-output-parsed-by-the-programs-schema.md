---
level: must
fact-type: parse-parses-value
about:
  role: from
  concept: model-output
with: []
tightens: outside-value-untyped-until-parsed
---

Every **model output** the **program** acts on is parsed by the **program**'s own closed **schema**,
whatever structure its provider guarantees.
Such a **model output** is a choice, a record or a **model tool**'s arguments.
No **model output** that fails its **schema** is repaired by guessing what the **language model**
meant.

## Why

A provider's structured output skips the constraints it cannot enforce and breaks on a refusal
or a cut, so an output trusted on the provider's word passes on data no schema of the program
checked — parse, don't validate.

## Examples

```pseudo title="Avoid"
let result = model.generate({
  ...buildTicketTriageCall(ticket),
  responseFormat: ticketTriageFormat,
})
let triage = readFinishedText(result).json as TicketTriage

call routeTicket(ticket.id, triage.queue)
```

```pseudo title="Prefer"
let ticketTriageSchema = closed {
  queue: "billing" | "shipping" | "returns",
  urgent: boolean,
}

let result = model.generate({
  ...buildTicketTriageCall(ticket),
  responseFormat: ticketTriageFormat,
})
let triage = ticketTriageSchema.parse(readFinishedText(result))

call routeTicket(ticket.id, triage.queue)
```
