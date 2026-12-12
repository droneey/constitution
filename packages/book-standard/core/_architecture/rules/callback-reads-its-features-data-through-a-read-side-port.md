---
level: should
fact-type: artefact-reached-through-artefact
about:
  role: reacher
  concept: port-callback
with: []
tightens: null
---

Every **port callback** an **outside system** calls reads its **feature**'s own data only through a
**port of the read side**, its **query**'s own or, in a **command**, one the **command** declares
for its **port callbacks**, never through one of the **write side**.

## Why

A port of the write side answers only the facts its commands need,
so a port callback that reads through one grows it an operation
for every question an outside system may ask, and ties those reads to the commands' store —
command–query responsibility segregation.

## Examples

```pseudo title="Avoid"
# support/application/use-cases/commands/answer-question/callbacks/past-tickets
function createPastTickets({ ticketRepository })
  return function({ customerId }, context)
    return call ticketRepository.findAllByCustomer(customerId, context)
```

```pseudo title="Prefer"
# support/application/use-cases/commands/answer-question/callbacks/past-tickets
function createPastTickets({ ticketHistory })
  return function({ customerId }, context)
    return call ticketHistory.listForCustomer(customerId, { limit: TICKET_HISTORY_LIMIT }, context)
```
