---
level: must
fact-type: occurrence-changes-runtime-entity
about:
  role: occurrence
  concept: rights-request
with: []
tightens: null
---

Every **request about a person's data** to have it erased erases all of that data from every **store**, cache and processor that keeps it, but the data a law or a retention period leaves. It is carried out within the time the law that binds the **product** sets. The data left is what a law makes the **program** keep; data in a backup while the retention period the project sets for its backups runs; and the **identifier** and the **network** **address** an **audit record**'s event needs, in that **audit record**, while the retention period the project sets for **audit records** runs.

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
