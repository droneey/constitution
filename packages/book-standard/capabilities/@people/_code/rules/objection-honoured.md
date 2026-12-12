---
level: must
fact-type: occurrence-causes-occurrence
about:
  role: consequence
  concept: processing
with: []
tightens: null
---

Every objection to a **processing** on the **program**'s legitimate interest,
or to direct marketing, stops that **processing**.
It stops within the time the law that binds the **product** sets.
Exempt: a **processing** other than direct marketing for which the **inventory** records grounds
that override the **person**'s.

## Why

The GDPR gives a person the right to object to what the program does on its own interest,
and an absolute one against marketing, so a processing that goes on after either is unlawful.

## Examples

```pseudo title="Avoid"
# marketing/application/use-cases/commands/send-newsletter.use-case
function createSendNewsletter({ customerQueries, mailer })
  return function(input, context)
    for customer in await customerQueries.listAll(context)  # those who objected included
      await mailer.send(composeNewsletter(customer, input.issue), context)
```

```pseudo title="Prefer"
# marketing/application/use-cases/commands/send-newsletter.use-case
function createSendNewsletter({ customerQueries, mailer })
  return function(input, context)
    for customer in await customerQueries.listReachableByMarketing(context)
      await mailer.send(composeNewsletter(customer, input.issue), context)
```

## Opt-out preference signals
