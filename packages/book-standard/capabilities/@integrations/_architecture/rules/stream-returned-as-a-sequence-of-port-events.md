---
level: must
fact-type: value-has-type
about:
  role: value
  concept: event-stream
with: []
tightens: null
---

Every **remote system**'s **stream** of **events** reaches the **application layer** as an asynchronous **sequence** of **port events** in the **feature**'s **words**. The **events** are no **domain events** but a union to which the **adapter** maps the wire's **events**, and the **sequence** completes at its end and fails at a **failure**.

## Why

A stream that hands the wire's events inward changes the application layer with every change of the remote transport.

## Examples

```pseudo title="Avoid"
# reports/application/contracts/report-stream.port
type ReportStreamPort = {
  open: function(ReportRequest, CallContext): AsyncSequence of AnalyticsWireMessage
}
```

```pseudo title="Prefer"
# reports/application/contracts/report-stream.port
type ReportStreamEvent = RowArrived | ReportFinished

type ReportStreamPort = {
  open: function(ReportRequest, CallContext): AsyncSequence of ReportStreamEvent
    fails with ReportStreamCutError, AnalyticsUnavailableError
}
```
