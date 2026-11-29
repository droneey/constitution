---
level: must
fact-type: failure-carried-by-value
about: {role: carrier, concept: unfinished-model-output}
with: []
tightens: null
---

Every **unfinished model output** ends as an **expected failure** of its own **type**, never as a complete **answer**.

## Why

A caller handed half an answer as a whole one acts on it, while one handed the failure for what it is can ask again, shorten or tell its person.

## Examples

```pseudo title="Avoid"
function summarizeTicket(ticket, context)
  let result = model.generate(buildTicketSummaryCall(ticket, context))

  return { summary: result.text }
```

```pseudo title="Prefer"
function summarizeTicket(ticket, context)
  let result = model.generate(buildTicketSummaryCall(ticket, context))

  if result.stopReason is not "end" then
    throw new UnfinishedSummaryError(ticket.id, result.stopReason)

  return { summary: result.text }
```
