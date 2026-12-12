---
level: must
fact-type: occurrence-changes-runtime-entity
about:
  role: occurrence
  concept: rights-request
with: []
tightens: null
---

Every **request about a person's data** to have it erased erases all of
that data from every **store**, cache and processor that keeps it,
within the time the law that binds the **product** sets.
Exempt: data a law makes the **program** keep,
and data in a backup or an **audit record** while the retention period the project sets for it runs.

## Why

A copy left behind is data the person was told was gone.

## Examples

```pseudo title="Avoid"
# composition/data-rights/application/use-cases/commands/erase-person.use-case
function createErasePerson({ eraseAccount })
  return function(input, context)
    await eraseAccount(input, context)  # orders, search and the mailing list keep the data
```

```pseudo title="Prefer"
# composition/data-rights/application/use-cases/commands/erase-person.use-case
function createErasePerson({ eraseAccount, anonymiseOrders, eraseFromSearch, eraseFromMailingList })
  return function(input, context)
    await eraseAccount(input, context)
    await anonymiseOrders(input, context)
    await eraseFromSearch(input, context)
    await eraseFromMailingList(input, context)
```
