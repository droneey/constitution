---
level: must
fact-type: value-has-type
about:
  role: value
  concept: event-stream
with: []
tightens: null
---

Every **remote system**'s **stream** of **events** reaches the **application layer** as an asynchronous **sequence** of **port events**, never of **domain events**, that completes only at the **stream**'s end and fails at every **failure**, a cut connection among them.

## Why

A stream that ends quietly when its connection is cut is read as complete, and one handed inward as domain events passes off what the remote system reported as facts its own feature decided.

## Examples

```pseudo title="Avoid"
# reports/infrastructure/analytics/report-stream.adapter
function open(request, context) yields ReportStreamEvent
  for await message in analytics.stream("/reports", request, { signal: context.signal })
    when message.type
      is "row" then yield RowArrived(parseRow(message.data))
      is "done" then yield ReportFinished()
  # a cut connection ends the loop, and the sequence completes as if whole
```

```pseudo title="Prefer"
# reports/infrastructure/analytics/report-stream.adapter
function open(request, context) yields ReportStreamEvent
  for await message in analytics.stream("/reports", request, { signal: context.signal })
    when message.type
      is "row" then yield RowArrived(parseRow(message.data))
      is "done" then
        yield ReportFinished()
        return

  throw new ReportStreamCutError(request.reportId)
```
