---
level: must
fact-type: occurrence-changes-runtime-entity
about:
  role: changed
  concept: sequence
with: []
tightens: null
---

Every **sequence** of **port events** is cancelled, with the **call** that feeds it, once its caller stops reading it.

## Why

A stream its caller cannot cancel by no longer reading runs on for nobody, holding its connection and spending the other side's quota.

## Examples

```pseudo title="Avoid"
# reports/infrastructure/analytics/report-stream.adapter
function open(request, context) yields ReportStreamEvent
  for await message in analytics.stream("/reports", request)  # runs on after its reader leaves
    when message.type
      is "row" then yield RowArrived(parseRow(message.data))
      is "done" then
        yield ReportFinished()
        return

  throw new ReportStreamCutError(request.reportId)
```

```pseudo title="Prefer"
# reports/infrastructure/analytics/report-stream.adapter
function open(request, context) yields ReportStreamEvent
  let connection = analytics.stream("/reports", request, { signal: context.signal })

  try
    for await message in connection
      when message.type
        is "row" then yield RowArrived(parseRow(message.data))
        is "done" then
          yield ReportFinished()
          return

    throw new ReportStreamCutError(request.reportId)
  finally
    connection.cancel()
```
