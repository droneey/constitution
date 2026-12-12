---
level: must
fact-type: value-has-measure
about:
  role: value
  concept: collection
with: []
tightens: null
---

Everything the **program** reads, keeps or starts in proportion to its data is bounded.
A **read** of a **collection** from outside, such as a **store**, a remote list, a queue or a file,
pages or refuses past its limit.
A **collection** kept beyond one **operation** as working **state**, such as a cache, a queue,
a buffer or a table of sessions, evicts, refuses or makes its producer wait at its bound.
**Work** started concurrently over a **collection** runs at most a set number at a time.
Exempt: from the third sentence, the records of the business the **program** exists to keep,
such as its orders or its accounts.

## Why

What only grows with the data works on test data and fails in production when the data grows,
far from the code that let it grow, by exhausting memory,
connections or the quota of the system it calls — backpressure.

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
