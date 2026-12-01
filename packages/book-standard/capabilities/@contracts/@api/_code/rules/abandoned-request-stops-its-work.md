---
level: should
fact-type: occurrence-has-quality
about:
  role: occurrence
  concept: api-request
with: []
tightens: null
---

When its caller cancels or abandons it, by a cancel message or a closed connection, every **API request** stops its **work** and the **calls** it made, and sends nothing more.

## Why

Work for a caller who left spends capacity and the quota of the systems it calls.

## Examples

```pseudo title="Avoid"
function streamYearReport(request, output, context)
  for month in request.months
    let rows = reports.listMonthRows(month)
    call output.write(rows)
```

```pseudo title="Prefer"
function streamYearReport(request, output, context)
  for month in request.months
    if context.signal.aborted then
      return

    let rows = reports.listMonthRows(month, context)
    call output.write(rows)
```
