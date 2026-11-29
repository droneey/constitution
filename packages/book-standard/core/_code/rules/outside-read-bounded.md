---
level: must
fact-type: value-has-measure
about: {role: value, concept: collection}
with: []
tightens: null
---

Every **read** of a **collection** from outside, such as a **read** of a **store**, a remote list, a queue or a file, has a limit. Beyond its limit it pages or refuses.

## Why

An unbounded read works on test data and fails in production when the data grows, far from the code that let it grow, by exhausting memory or the quota of the system it reads.

## Examples

```pseudo title="Avoid"
function listOverdueInvoices(cursor, today, invoiceQueries)
  return invoiceQueries.list({ dueBefore: today, after: cursor })
```

```pseudo title="Prefer"
function listOverdueInvoices(cursor, today, invoiceQueries)
  return invoiceQueries.list({
    dueBefore: today,
    after: cursor,
    limit: maxPageSize,
  })
```
