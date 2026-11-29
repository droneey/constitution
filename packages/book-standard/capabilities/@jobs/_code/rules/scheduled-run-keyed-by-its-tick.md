---
level: must
fact-type: occurrence-has-quality
about: {role: occurrence, concept: run}
with: []
tightens: null
---

Every **run** of a **scheduled job** is keyed by its **tick** and idempotent: a **tick** run twice, after a scheduler's **retry** or a claim whose lease expired, changes nothing the first **run** did not.

## Why

Schedulers promise about one run per tick, sometimes two and sometimes none, so a run not keyed by its tick repeats its effect each time a tick runs twice.

It builds on `operation-idempotent-by-design`.

## Examples

```pseudo title="Avoid"
# billing/application/use-cases/commands/bill-subscriptions.use-case
function createBillSubscriptions({ subscriptionRepository, invoiceRepository, ids })
  return function(input, context)
    for subscription in await subscriptionRepository.listDueAt(input.tick, context)
      let issued = issue(ids.next(), subscription)  # a tick run twice bills twice

      await invoiceRepository.save(issued.invoice, [issued.event], context)
```

```pseudo title="Prefer"
# billing/application/use-cases/commands/bill-subscriptions.use-case
function createBillSubscriptions({ subscriptionRepository, invoiceRepository })
  return function(input, context)
    for subscription in await subscriptionRepository.listDueAt(input.tick, context)
      let invoiceId = deriveInvoiceId(subscription.id, input.tick)

      if await invoiceRepository.find(invoiceId, context) is <absent> then
        let issued = issue(invoiceId, subscription)

        await invoiceRepository.save(issued.invoice, [issued.event], context)
```
