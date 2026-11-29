---
level: must
fact-type: artefact-has-measure
about: {role: artefact, concept: text}
with: []
tightens: null
---

All **text** a caller sends toward a **language model** is refused past a length the project sets, before any **call** is made.

## Why

Every model token sent is paid for and slows the answer, and a caller who chooses the length chooses the cost.

## Examples

```pseudo title="Avoid"
function summarizeTicket(ticket, context)
  return ticketSummarizer.summarize(ticket.body, context)
```

```pseudo title="Prefer"
let maxTicketCharacters = 20000

function summarizeTicket(ticket, context)
  if ticket.body.length > maxTicketCharacters then
    throw new TicketTooLongError(ticket.id, maxTicketCharacters)

  return ticketSummarizer.summarize(ticket.body, context)
```
