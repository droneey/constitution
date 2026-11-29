---
level: must
fact-type: occurrence-changes-runtime-entity
about: {role: occurrence, concept: write}
with: []
tightens: null
---

Every **write** that changes several things and can go through neither one **transaction** nor a **temporary file** renamed into place, such as a **write** to systems outside, is idempotent, so a rerun completes what a stop left half done.

## Why

A write that stops halfway leaves data no rule of the program expects, and nothing later can tell which half took effect.

## Examples

```pseudo title="Avoid"
# billing/infrastructure/ledger/invoice-publisher.adapter
function publish(invoice, context)
  call ledger.append(convertToEntry(invoice), context)
  call mailer.send(composeEmail(invoice), context)
# a rerun after a stop between the two appends the entry again
```

```pseudo title="Prefer"
# billing/infrastructure/ledger/invoice-publisher.adapter
function publish(invoice, context)
  call ledger.append(convertToEntry(invoice), { key: invoice.id }, context)
  call mailer.send(composeEmail(invoice), { key: invoice.id }, context)
# a rerun completes what a stop left half done
```
