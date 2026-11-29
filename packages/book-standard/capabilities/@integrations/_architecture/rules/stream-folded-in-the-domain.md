---
level: must
fact-type: code-uses-value
about: {role: value, concept: event-stream}
with: []
tightens: null
---

Every **stream** of **events** that builds an **entity** is folded by a pure **function** of the **domain model**. It is never folded in the **remote transport**, nor in a cache that holds what the **stream** delivers.

## Why

A fold written into the remote transport or a cache is proven only over a network, and changes with every change of the remote transport.

## Examples

```pseudo title="Avoid"
# reports/infrastructure/analytics/report-stream.adapter
function open(request, context) yields ReportStreamEvent
  let connection = analytics.stream("/reports", request, { signal: context.signal })
  let totalCents = 0

  try
    for await message in connection
      when message.type
        is "row" then
          totalCents = totalCents + message.data.amountCents  # folded in the adapter
          yield RowArrived(parseRow(message.data), totalCents)
        is "done" then
          yield ReportFinished()
          return

    throw new ReportStreamCutError(request.reportId)
  finally
    connection.cancel()
```

```pseudo title="Prefer"
# reports/domain/report/transitions/report.transitions
function addRow(report, row)
  return { ...report, rows: [...report.rows, row], totalCents: report.totalCents + row.amountCents }

# reports/application/use-cases/queries/build-report.use-case
function createBuildReport({ reportStream })
  return function(input, context)
    let report = createEmptyReport(input.reportId)

    for await event in reportStream.open(input.request, context)
      if event is RowArrived then
        report = addRow(report, event.row)

    return report
```
